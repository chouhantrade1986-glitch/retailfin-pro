import cors from "cors";
import "dotenv/config";
import express from "express";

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
  respondWithDebit(response, "DMT", request.body.amount);
});

app.post("/api/transactions/payout", (request, response) => {
  respondWithDebit(response, "Payout", request.body.amount);
});

app.post("/api/transactions/wallet-transfer", (request, response) => {
  respondWithDebit(response, "Wallet Transfer", request.body.amount);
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

function maskedGstin(gstin) {
  const value = String(gstin || "").toUpperCase();
  return value.length >= 2 ? `${value.slice(0, 2)}••••••••••` : "[GSTIN Redacted]";
}
