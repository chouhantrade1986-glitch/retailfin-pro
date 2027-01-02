import cors from "cors";
import "dotenv/config";
import express from "express";
import { createHash, createHmac, timingSafeEqual, randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { databaseEnabled, getDatabaseMode, pool, withDbTransaction } from "./db.js";
import { createProviderRegistry } from "./providers/index.js";

const scrypt = promisify(scryptCallback);
const app = express();
const port = Number(process.env.PORT || 3000);
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5174").split(",").map((origin) => origin.trim());

app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

const jwtSecret = process.env.JWT_SECRET;
const demoMpinHash = process.env.DEMO_MPIN_HASH;

const mockWallet = { balance: 48650, currency: "INR" };
const mockLedger = [];
const mockKyc = [];
const mockTickets = [];
const idempotencyResponses = new Map();
const pendingIdempotency = new Map();
const refreshTokens = new Map();
const accessTokenTtlSeconds = 900;
const refreshTokenTtlSeconds = 7 * 24 * 60 * 60;
const providers = createProviderRegistry();

app.use((request, _response, next) => {
  request.auditContext = {
    requestId: request.header("X-Request-ID") || randomBytes(8).toString("hex"),
    method: request.method,
    path: request.path,
  };
  next();
});

app.get("/api/health", async (_request, response) => {
  const db = await getDatabaseMode();
  response.json({
    ok: true,
    service: "RetailFin Pro API",
    database: "retailfin_pro_db",
    mode: db.mode,
    dbReady: db.dbReady,
    providers: providers.mode,
  });
});

app.post("/api/providers/otp/request", (request, response) => {
  providers.otp.requestOtp({
    mobile: String(request.body.mobile || ""),
    purpose: request.body.purpose === "transaction" ? "transaction" : "login",
  }).then((result) => response.json({ ok: true, data: result }));
});

app.post("/api/providers/payout", async (request, response) => {
  const result = await providers.payout.submitPayout({
    amount: Number(request.body.amount),
    bankAccountLast4: String(request.body.bankAccountLast4 || "").slice(-4),
    mode: request.body.mode === "NEFT" ? "NEFT" : "IMPS",
    idempotencyKey: request.header("Idempotency-Key") || "",
  });
  response.json({ ok: true, data: result });
});

app.post("/api/providers/rd/capture", async (request, response) => {
  const result = await providers.rd.capture({
    bank: String(request.body.bank || ""),
    operation: request.body.operation || "Balance Enquiry",
    sessionId: String(request.body.sessionId || `RD-${randomBytes(4).toString("hex")}`),
  });
  response.json({ ok: true, data: result });
});

app.post("/api/auth/login", async (request, response) => {
  if (!jwtSecret) {
    return response.status(503).json({ error: "JWT_SECRET is not configured" });
  }
  const mobile = String(request.body.mobile || "");
  const role = normalizeRole(request.body.role);
  if (!/^[6-9]\d{9}$/.test(mobile) || !role) {
    return response.status(400).json({ error: "Valid mobile and role are required" });
  }
  if (databaseEnabled) {
    try {
      await withDbTransaction(async (connection) => {
        await ensureUser(connection, mobile, role);
      });
    } catch {
      return response.status(503).json({ error: "Database unavailable" });
    }
  }
  const token = signJwt({ sub: `demo-${mobile}`, role }, jwtSecret, accessTokenTtlSeconds);
  const refreshToken = randomBytes(32).toString("hex");
  refreshTokens.set(refreshToken, {
    mobile,
    role,
    expiresAt: Date.now() + refreshTokenTtlSeconds * 1000,
  });
  writeAuditLog("auth.login", "success", request.auditContext, { role });
  return response.json({
    ok: true,
    demo: true,
    token,
    refreshToken,
    expiresIn: accessTokenTtlSeconds,
    role,
  });
});

app.get("/api/auth/session", authenticate, (request, response) => {
  response.json({
    ok: true,
    role: request.auth.role,
    expiresAt: request.auth.exp,
  });
});

app.post("/api/auth/mpin", authenticate, async (request, response) => {
  if (!demoMpinHash) {
    return response.status(503).json({ error: "DEMO_MPIN_HASH is not configured" });
  }
  try {
    const mobile = requestUserSubject(request);
    let storedHash = demoMpinHash;
    if (databaseEnabled) {
      const [rows] = await pool.query("SELECT mpin_hash FROM users WHERE mobile = ?", [mobile]);
      storedHash = rows[0]?.mpin_hash || "";
    }
    const ok = await verifyMpin(String(request.body.mpin || ""), storedHash);
    writeAuditLog("auth.mpin.verify", ok ? "success" : "denied", request.auditContext);
    response.json({ ok, demo: true });
  } catch {
    writeAuditLog("auth.mpin.verify", "error", request.auditContext);
    response.status(500).json({ error: "MPIN verification failed" });
  }
});

app.post("/api/auth/refresh", (request, response) => {
  const refreshToken = String(request.body.refreshToken || "");
  const session = refreshTokens.get(refreshToken);
  if (!session || session.expiresAt <= Date.now()) {
    refreshTokens.delete(refreshToken);
    return response.status(401).json({ error: "Refresh session expired" });
  }
  refreshTokens.delete(refreshToken);
  const nextRefreshToken = randomBytes(32).toString("hex");
  refreshTokens.set(nextRefreshToken, {
    mobile: session.mobile,
    role: session.role,
    expiresAt: Date.now() + refreshTokenTtlSeconds * 1000,
  });
  const token = signJwt({ sub: `demo-${session.mobile}`, role: session.role }, jwtSecret, accessTokenTtlSeconds);
  writeAuditLog("auth.refresh", "success", request.auditContext, { role: session.role });
  return response.json({ ok: true, token, refreshToken: nextRefreshToken, expiresIn: accessTokenTtlSeconds, role: session.role });
});

app.post("/api/auth/logout", (request, response) => {
  const refreshToken = String(request.body.refreshToken || "");
  refreshTokens.delete(refreshToken);
  writeAuditLog("auth.logout", "success", request.auditContext);
  return response.json({ ok: true });
});

app.get("/api/wallet", authenticate, async (_request, response) => {
  if (!databaseEnabled) {
    response.json({ data: mockWallet, source: "api" });
    return;
  }
  try {
    const userId = await resolveUserId(requestUserSubject(_request));
    const [rows] = await pool.query("SELECT balance_minor FROM wallet WHERE user_id = ?", [userId]);
    response.json({ data: { balance: Number(rows[0]?.balance_minor ?? 0), currency: "INR" }, source: "api" });
  } catch {
    response.status(503).json({ error: "Database unavailable" });
  }
});

app.get("/api/ledger", authenticate, async (_request, response) => {
  if (!databaseEnabled) {
    response.json({ data: mockLedger, source: "api" });
    return;
  }
  try {
    const userId = await resolveUserId(requestUserSubject(_request));
    const [rows] = await pool.query(
      "SELECT external_id AS id, service AS name, amount_minor AS amount, type, status, created_at AS at FROM ledger WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
      [userId],
    );
    response.json({ data: rows, source: "api" });
  } catch {
    response.status(503).json({ error: "Database unavailable" });
  }
});

app.post("/api/transactions/dmt", authenticate, requireRoles("Retailer", "Distributor", "Admin"), (request, response) => {
  writeAuditLog("transaction.dmt.request", "accepted", request.auditContext, { role: request.auth.role });
  runIdempotentDebit(request, response, "DMT", request.body.amount);
});

app.post("/api/transactions/payout", authenticate, requireRoles("Retailer", "Distributor", "Admin"), (request, response) => {
  writeAuditLog("transaction.payout.request", "accepted", request.auditContext, { role: request.auth.role });
  runIdempotentDebit(request, response, "Payout", request.body.amount);
});

app.post("/api/transactions/wallet-transfer", authenticate, requireRoles("Distributor", "Admin"), (request, response) => {
  writeAuditLog("transaction.wallet-transfer.request", "accepted", request.auditContext, { role: request.auth.role });
  runIdempotentDebit(request, response, "Wallet Transfer", request.body.amount);
});

app.get("/api/kyc", authenticate, requireRoles("Retailer", "Distributor", "Admin"), async (_request, response) => {
  if (!databaseEnabled) {
    response.json({ data: mockKyc, source: "api" });
    return;
  }
  try {
    const userId = await resolveUserId(requestUserSubject(_request));
    const [rows] = await pool.query(
      "SELECT id, masked_aadhaar AS maskedId, kyc_status AS status, document_metadata AS documents, gstin_masked AS gstin, state_code AS gstStateCode, gst_status AS gstinStatus FROM kyc_gst_profiles WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
    );
    response.json({ data: rows, source: "api" });
  } catch {
    response.status(503).json({ error: "Database unavailable" });
  }
});

app.post("/api/kyc", authenticate, requireRoles("Retailer", "Distributor", "Admin"), async (request, response) => {
  const entry = {
    id: `KYC-${Date.now().toString().slice(-8)}`,
    name: request.body.name,
    maskedId: "[Aadhaar Redacted]",
    status: "Pending Verification",
  };
  if (databaseEnabled) {
    try {
      const userId = await resolveUserId(requestUserSubject(request));
      await pool.execute(
        "INSERT INTO kyc_gst_profiles (user_id, masked_aadhaar, gstin_masked, state_code, document_metadata, kyc_status, gst_status) VALUES (?, ?, ?, ?, ?, 'Pending Verification', 'Pending GST Verification')",
        [userId, entry.maskedId, request.body.gstinMasked || "[GSTIN Redacted]", request.body.stateCode || "", JSON.stringify(request.body.documents || {})],
      );
    } catch {
      return response.status(503).json({ error: "Database unavailable" });
    }
  }
  mockKyc.unshift(entry);
  response.status(201).json({ data: entry, source: "api" });
});

app.get("/api/gst-profiles", authenticate, requireRoles("Retailer", "Distributor", "Admin"), (_request, response) => response.json({ data: [], source: "api" }));

app.post("/api/gst-profiles", authenticate, requireRoles("Retailer", "Distributor", "Admin"), (request, response) => {
  response.status(201).json({
    data: {
      gstin: maskedGstin(request.body.gstin),
      stateCode: String(request.body.gstin || "").slice(0, 2),
      status: "Pending GST Verification",
    },
    source: "api",
  });
});

app.get("/api/tickets", authenticate, async (_request, response) => {
  if (!databaseEnabled) {
    response.json({ data: mockTickets, source: "api" });
    return;
  }
  try {
    const userId = await resolveUserId(requestUserSubject(_request));
    const [rows] = await pool.query("SELECT id, subject, status, resolution_note AS note FROM tickets WHERE user_id = ? ORDER BY created_at DESC", [userId]);
    response.json({ data: rows, source: "api" });
  } catch {
    response.status(503).json({ error: "Database unavailable" });
  }
});

app.post("/api/tickets", authenticate, async (request, response) => {
  const ticket = {
    id: `TICKET-${Date.now().toString().slice(-8)}`,
    subject: request.body.subject,
    status: "Open",
    note: request.body.description || "",
  };
  if (databaseEnabled) {
    try {
      const userId = await resolveUserId(requestUserSubject(request));
      await pool.execute("INSERT INTO tickets (user_id, subject, description, status) VALUES (?, ?, ?, 'Open')", [userId, ticket.subject, ticket.note]);
    } catch {
      return response.status(503).json({ error: "Database unavailable" });
    }
  }
  mockTickets.unshift(ticket);
  response.status(201).json({ data: ticket, source: "api" });
});

app.patch("/api/tickets/:id", authenticate, requireRoles("Admin"), async (request, response) => {
  const ticket = mockTickets.find((item) => item.id === request.params.id);
  if (!ticket && !databaseEnabled) return response.status(404).json({ error: "Ticket not found" });
  if (databaseEnabled) {
    try {
      await pool.execute("UPDATE tickets SET status = 'Resolved', resolution_note = ?, resolved_at = NOW() WHERE id = ?", [request.body.note || "", request.params.id]);
    } catch {
      return response.status(503).json({ error: "Database unavailable" });
    }
  }
  if (!ticket) {
    writeAuditLog("admin.ticket.resolve", "success", request.auditContext, { ticketId: request.params.id, role: request.auth.role });
    return response.json({ data: { id: request.params.id, status: "Resolved", note: request.body.note || "" }, source: "api" });
  }
  ticket.status = "Resolved";
  ticket.note = request.body.note || ticket.note;
  writeAuditLog("admin.ticket.resolve", "success", request.auditContext, { ticketId: ticket.id, role: request.auth.role });
  return response.json({ data: ticket, source: "api" });
});

app.use((_request, response) => response.status(404).json({ error: "API route not found" }));

app.listen(port, () => {
  console.log(`RetailFin Pro API listening on http://localhost:${port}`);
});

async function runIdempotentDebit(request, response, service, rawAmount) {
  const idempotencyKey = request.header("Idempotency-Key");
  if (!idempotencyKey) {
    response.status(400).json({ error: "Idempotency-Key header is required" });
    return;
  }

  const existing = idempotencyResponses.get(idempotencyKey);
  if (existing) {
    response.status(existing.status).json(existing.body);
    return;
  }

  const pending = pendingIdempotency.get(idempotencyKey);
  if (pending) {
    try {
      const replay = await pending;
      response.status(replay.status).json(replay.body);
    } catch (error) {
      response.status(500).json({ error: error instanceof Error ? error.message : "Transaction failed" });
    }
    return;
  }

  const operation = (async () => {
    const execute = () => {
      const amount = Number(rawAmount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return { status: 400, body: { error: "Invalid amount" } };
      }
      if (amount > mockWallet.balance) {
        return { status: 422, body: { error: "Insufficient wallet balance" } };
      }
      const entry = {
        id: `${service}-${Date.now().toString().slice(-8)}`,
        name: service,
        amount,
        type: "debit",
        status: "Success",
      };
      mockWallet.balance -= amount;
      mockLedger.unshift(entry);
      return { status: 200, body: { data: { wallet: mockWallet, transaction: entry }, source: "api" } };
    };

    if (databaseEnabled) {
      return withDbTransaction(async (connection) => {
        const userId = await resolveUserId(requestUserSubject(request), connection);
        const amount = Number(rawAmount);
        if (!Number.isFinite(amount) || amount <= 0) return { status: 400, body: { error: "Invalid amount" } };
        const requestHash = createHash("sha256").update(JSON.stringify({ service, amount })).digest("hex");
        const [existingRows] = await connection.query(
          "SELECT response_status, response_body FROM idempotency_keys WHERE idempotency_key = ?",
          [idempotencyKey],
        );
        if (existingRows.length > 0) {
          const stored = existingRows[0];
          return {
            status: Number(stored.response_status),
            body: typeof stored.response_body === "string" ? JSON.parse(stored.response_body) : stored.response_body,
          };
        }
        const [walletRows] = await connection.query(
          "SELECT balance_minor, version FROM wallet WHERE user_id = ? FOR UPDATE",
          [userId],
        );
        const currentBalance = Number(walletRows[0]?.balance_minor ?? 0);
        if (currentBalance < amount) return { status: 422, body: { error: "Insufficient wallet balance" } };
        const externalId = `${service}-${randomBytes(12).toString("hex")}`;
        await connection.execute(
          "UPDATE wallet SET balance_minor = balance_minor - ?, version = version + 1 WHERE user_id = ?",
          [amount, userId],
        );
        await connection.execute(
          "INSERT INTO ledger (user_id, external_id, service, amount_minor, type, status) VALUES (?, ?, ?, ?, 'debit', 'Success')",
          [userId, externalId, service, amount],
        );
        const body = {
          data: {
            wallet: { balance: currentBalance - amount, currency: "INR" },
            transaction: { id: externalId, name: service, amount, type: "debit", status: "Success" },
          },
          source: "api",
        };
        await connection.execute(
          "INSERT INTO idempotency_keys (idempotency_key, user_id, request_hash, response_status, response_body, expires_at) VALUES (?, ?, ?, 200, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR))",
          [idempotencyKey, userId, requestHash, JSON.stringify(body)],
        );
        return { status: 200, body };
      });
    }
    return execute();
  })();

  pendingIdempotency.set(idempotencyKey, operation);
  try {
    const replay = await operation;
    idempotencyResponses.set(idempotencyKey, replay);
    response.status(replay.status).json(replay.body);
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Transaction failed" });
  } finally {
    pendingIdempotency.delete(idempotencyKey);
  }
}

function maskedGstin(gstin) {
  const value = String(gstin || "").toUpperCase();
  return value.length >= 2 ? `${value.slice(0, 2)}••••••••••` : "[GSTIN Redacted]";
}

function requestUserSubject(request) {
  return String(request.auth?.sub || "").replace(/^demo-/, "");
}

async function resolveUserId(mobile, connection = pool) {
  const [rows] = await connection.query("SELECT id FROM users WHERE mobile = ?", [mobile]);
  if (rows.length === 0) throw new Error("User not found");
  return rows[0].id;
}

async function ensureUser(connection, mobile, role) {
  await connection.execute(
    "INSERT INTO users (mobile, role, mpin_hash) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE role = VALUES(role)",
    [mobile, role, demoMpinHash || ""],
  );
  await connection.execute(
    "INSERT INTO wallet (user_id, balance_minor) SELECT id, 48650 FROM users WHERE mobile = ? ON DUPLICATE KEY UPDATE user_id = user_id",
    [mobile],
  );
}

function writeAuditLog(action, outcome, context, metadata = {}) {
  const entry = {
    at: new Date().toISOString(),
    action,
    outcome,
    requestId: context.requestId,
    method: context.method,
    path: context.path,
    metadata,
  };
  console.log(JSON.stringify(entry));
}

function normalizeRole(role) {
  const value = String(role || "");
  return ["Admin", "Distributor", "Retailer"].includes(value) ? value : null;
}

function signJwt(payload, secret, ttlSeconds = accessTokenTtlSeconds) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds })).toString("base64url");
  const signature = createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${signature}`;
}

function verifyJwt(token, secret) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = createHmac("sha256", secret).update(`${header}.${body}`).digest();
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return typeof payload.exp === "number" && payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
  } catch {
    return null;
  }
}

function authenticate(request, response, next) {
  if (!jwtSecret) return response.status(503).json({ error: "JWT_SECRET is not configured" });
  const token = request.header("Authorization")?.replace(/^Bearer\s+/i, "");
  const payload = token ? verifyJwt(token, jwtSecret) : null;
  if (!payload) return response.status(401).json({ error: "Authentication required" });
  request.auth = payload;
  return next();
}

function requireRoles(...roles) {
  return (request, response, next) => {
    if (!roles.includes(request.auth?.role)) {
      return response.status(403).json({ error: "Insufficient role permissions" });
    }
    return next();
  };
}

export async function hashMpin(mpin, salt = randomBytes(16).toString("hex")) {
  const key = await scrypt(mpin, salt, 64);
  return `${salt}:${Buffer.from(key).toString("hex")}`;
}

export async function verifyMpin(mpin, storedHash) {
  const [salt, storedKeyHex] = String(storedHash || "").split(":");
  if (!salt || !storedKeyHex || !/^\d{4}$/.test(mpin)) return false;
  const derived = await scrypt(mpin, salt, 64);
  const storedKey = Buffer.from(storedKeyHex, "hex");
  return storedKey.length === derived.length && timingSafeEqual(storedKey, derived);
}
