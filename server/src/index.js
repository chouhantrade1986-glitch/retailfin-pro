import cors from "cors";
import "dotenv/config";
import express from "express";
import { withDbTransaction } from "./db.js";

const app = express();
const port = Number(process.env.PORT || 3000);
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5174").split(",").map((origin) => origin.trim());

app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

const mockWallet = { balance: 48650, currency: "INR" };
const mockLedger = [];
const mockKyc = [];
const mockTickets = [];
const idempotencyResponses = new Map();
const pendingIdempotency = new Map();

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, service: "RetailFin Pro API", database: "retailfin_pro_db" });
});

app.post("/api/auth/login", (request, response) => {
  const { mobile } = request.body;
  response.json({ ok: true, demo: true, challengeId: `demo-${String(mobile || "").slice(-4)}` });
});

app.post("/api/auth/mpin", (request, response) => {
  const mpin = String(request.body.mpin || "");
  response.json({ ok: /^\d{4}$/.test(mpin), demo: true });
});

app.get("/api/wallet", (_request, response) => {
  response.json({ data: mockWallet, source: "api" });
});

app.get("/api/ledger", (_request, response) => {
  response.json({ data: mockLedger, source: "api" });
});

app.post("/api/transactions/dmt", (request, response) => {
  runIdempotentDebit(request, response, "DMT", request.body.amount);
});

app.post("/api/transactions/payout", (request, response) => {
  runIdempotentDebit(request, response, "Payout", request.body.amount);
});

app.post("/api/transactions/wallet-transfer", (request, response) => {
  runIdempotentDebit(request, response, "Wallet Transfer", request.body.amount);
});

app.get("/api/kyc", (_request, response) => response.json({ data: mockKyc, source: "api" }));

app.post("/api/kyc", (request, response) => {
  const entry = {
    id: `KYC-${Date.now().toString().slice(-8)}`,
    name: request.body.name,
    maskedId: "[Aadhaar Redacted]",
    status: "Pending Verification",
  };
  mockKyc.unshift(entry);
  response.status(201).json({ data: entry, source: "api" });
});

app.get("/api/gst-profiles", (_request, response) => response.json({ data: [], source: "api" }));

app.post("/api/gst-profiles", (request, response) => {
  response.status(201).json({
    data: {
      gstin: maskedGstin(request.body.gstin),
      stateCode: String(request.body.gstin || "").slice(0, 2),
      status: "Pending GST Verification",
    },
    source: "api",
  });
});

app.get("/api/tickets", (_request, response) => response.json({ data: mockTickets, source: "api" }));

app.post("/api/tickets", (request, response) => {
  const ticket = {
    id: `TICKET-${Date.now().toString().slice(-8)}`,
    subject: request.body.subject,
    status: "Open",
    note: request.body.description || "",
  };
  mockTickets.unshift(ticket);
  response.status(201).json({ data: ticket, source: "api" });
});

app.patch("/api/tickets/:id", (request, response) => {
  const ticket = mockTickets.find((item) => item.id === request.params.id);
  if (!ticket) return response.status(404).json({ error: "Ticket not found" });
  ticket.status = "Resolved";
  ticket.note = request.body.note || ticket.note;
  return response.json({ data: ticket, source: "api" });
});

app.use((_request, response) => response.status(404).json({ error: "API route not found" }));

app.listen(port, () => {
  console.log(`RetailFin Pro API listening on http://localhost:${port}`);
});

function respondWithDebit(response, service, rawAmount) {
  const amount = Number(rawAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return response.status(400).json({ error: "Invalid amount" });
  }
  if (amount > mockWallet.balance) {
    return response.status(422).json({ error: "Insufficient wallet balance" });
  }
  mockWallet.balance -= amount;
  const entry = {
    id: `${service}-${Date.now().toString().slice(-8)}`,
    name: service,
    amount,
    type: "debit",
    status: "Success",
  };
  mockLedger.unshift(entry);
  return response.json({ data: { wallet: mockWallet, transaction: entry }, source: "api" });
}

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
