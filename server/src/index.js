import cors from "cors";
import "dotenv/config";
import express from "express";
import { createHmac, timingSafeEqual, randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { withDbTransaction } from "./db.js";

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

app.use((request, _response, next) => {
  request.auditContext = {
    requestId: request.header("X-Request-ID") || randomBytes(8).toString("hex"),
    method: request.method,
    path: request.path,
  };
  next();
});

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, service: "RetailFin Pro API", database: "retailfin_pro_db" });
});

app.post("/api/auth/login", (request, response) => {
  if (!jwtSecret) {
    return response.status(503).json({ error: "JWT_SECRET is not configured" });
  }
  const mobile = String(request.body.mobile || "");
  const role = normalizeRole(request.body.role);
  if (!/^[6-9]\d{9}$/.test(mobile) || !role) {
    return response.status(400).json({ error: "Valid mobile and role are required" });
  }
  const token = signJwt({ sub: `demo-${mobile}`, role }, jwtSecret);
  writeAuditLog("auth.login", "success", request.auditContext, { role });
  return response.json({ ok: true, demo: true, token, role });
});

app.post("/api/auth/mpin", (request, response) => {
  if (!demoMpinHash) {
    return response.status(503).json({ error: "DEMO_MPIN_HASH is not configured" });
  }
  verifyMpin(String(request.body.mpin || ""), demoMpinHash).then((ok) => {
    writeAuditLog("auth.mpin.verify", ok ? "success" : "denied", request.auditContext);
    response.json({ ok, demo: true });
  }).catch(() => {
    writeAuditLog("auth.mpin.verify", "error", request.auditContext);
    response.status(500).json({ error: "MPIN verification failed" });
  });
});

app.get("/api/wallet", authenticate, (_request, response) => {
  response.json({ data: mockWallet, source: "api" });
});

app.get("/api/ledger", authenticate, (_request, response) => {
  response.json({ data: mockLedger, source: "api" });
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

app.get("/api/kyc", authenticate, requireRoles("Retailer", "Distributor", "Admin"), (_request, response) => response.json({ data: mockKyc, source: "api" }));

app.post("/api/kyc", authenticate, requireRoles("Retailer", "Distributor", "Admin"), (request, response) => {
  const entry = {
    id: `KYC-${Date.now().toString().slice(-8)}`,
    name: request.body.name,
    maskedId: "[Aadhaar Redacted]",
    status: "Pending Verification",
  };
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

app.get("/api/tickets", authenticate, (_request, response) => response.json({ data: mockTickets, source: "api" }));

app.post("/api/tickets", authenticate, (request, response) => {
  const ticket = {
    id: `TICKET-${Date.now().toString().slice(-8)}`,
    subject: request.body.subject,
    status: "Open",
    note: request.body.description || "",
  };
  mockTickets.unshift(ticket);
  response.status(201).json({ data: ticket, source: "api" });
});

app.patch("/api/tickets/:id", authenticate, requireRoles("Admin"), (request, response) => {
  const ticket = mockTickets.find((item) => item.id === request.params.id);
  if (!ticket) return response.status(404).json({ error: "Ticket not found" });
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

    if (process.env.DB_ENABLED === "true") {
      return withDbTransaction(async (connection) => {
        const [rows] = await connection.query("SELECT 1 AS ok");
        if (rows[0]?.ok !== 1) throw new Error("Database transaction guard unavailable");
        return execute();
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

function signJwt(payload, secret) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url");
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
