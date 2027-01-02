import { createHmac, randomBytes, scryptSync } from "node:crypto";
import { spawn } from "node:child_process";

const port = 3199;
const baseUrl = `http://localhost:${port}`;
const dbMode = process.argv.includes("--db");
const jwtSecret = `test-${randomBytes(24).toString("hex")}`;
const mpin = "1234";
const salt = randomBytes(16).toString("hex");
const mpinHash = `${salt}:${scryptSync(mpin, salt, 64).toString("hex")}`;
const server = spawn(process.execPath, ["server/src/index.js"], {
  cwd: process.cwd(),
  env: {
    ...process.env,
    PORT: String(port),
    JWT_SECRET: jwtSecret,
    DEMO_MPIN_HASH: mpinHash,
    DB_ENABLED: dbMode ? "true" : "false",
    MYSQL_HOST: dbMode ? process.env.MYSQL_HOST || process.env.DB_HOST || "127.0.0.1" : "",
    DB_HOST: dbMode ? process.env.DB_HOST || process.env.MYSQL_HOST || "127.0.0.1" : "",
    DB_NAME: process.env.DB_NAME || "retailfin_pro_db",
    DB_USER: process.env.DB_USER || "root",
    DB_PASSWORD: process.env.DB_PASSWORD || "",
  },
  stdio: ["ignore", "pipe", "pipe"],
});

let serverOutput = "";
server.stdout.on("data", (chunk) => { serverOutput += chunk.toString(); });
server.stderr.on("data", (chunk) => { serverOutput += chunk.toString(); });

async function main() {
  try {
  await waitForServer();
  const health = await request("/api/health");
  assert(health.response.status === 200, "health should return 200");
  assert(health.body.ok === true, "health contract should contain ok=true");
  assert(health.body.mode === (dbMode ? "mysql" : "in-memory"), `health should report ${dbMode ? "mysql" : "in-memory"} mode`);
  assert(health.body.dbReady === dbMode, `health dbReady should be ${dbMode}`);
  assert(health.body.providers === "sandbox-mock", "local smoke health should report sandbox provider mode");

  const otpProvider = await request("/api/providers/otp/request", {
    method: "POST",
    body: JSON.stringify({ mobile: "9876543210", purpose: "login" }),
  });
  assert(otpProvider.response.status === 200 && otpProvider.body.data.challengeId, "OTP provider contract should return a challenge");

  const payoutProvider = await request("/api/providers/payout", {
    method: "POST",
    headers: { "Idempotency-Key": `provider-${randomBytes(6).toString("hex")}` },
    body: JSON.stringify({ amount: 100, bankAccountLast4: "1234", mode: "IMPS" }),
  });
  assert(payoutProvider.response.status === 200 && payoutProvider.body.data.providerRef, "Payout provider contract should return a provider reference");

  const rdProvider = await request("/api/providers/rd/capture", {
    method: "POST",
    body: JSON.stringify({ bank: "Demo Bank", operation: "Balance Enquiry", sessionId: "RD-SMOKE" }),
  });
  assert(rdProvider.response.status === 200 && rdProvider.body.data.maskedIdentity === "[Aadhaar Redacted]", "RD contract should preserve masked identity");

  const login = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ mobile: "9876543210", role: "Retailer" }),
  });
  assert(login.response.status === 200, "Retailer login should succeed");
  assert(login.body.ok === true && typeof login.body.token === "string", "Login should return a token");

  const mpinCheck = await request("/api/auth/mpin", {
    method: "POST",
    headers: { Authorization: `Bearer ${login.body.token}` },
    body: JSON.stringify({ mpin }),
  });
  assert(mpinCheck.body.ok === true, "Correct MPIN should verify");

  const denied = await request("/api/transactions/wallet-transfer", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${login.body.token}`,
      "Idempotency-Key": `denied-${randomBytes(6).toString("hex")}`,
    },
    body: JSON.stringify({ amount: 100 }),
  });
  assert(denied.response.status === 403, "Retailer should be denied distributor wallet transfer");

  const unauthenticated = await request("/api/wallet");
  assert(unauthenticated.response.status === 401, "Protected wallet route should require auth");

  const idempotencyKey = `replay-${randomBytes(8).toString("hex")}`;
  const first = await request("/api/transactions/dmt", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${login.body.token}`,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ amount: 100 }),
  });
  const replay = await request("/api/transactions/dmt", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${login.body.token}`,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ amount: 100 }),
  });
  assert(first.response.status === 200, "First idempotent DMT should succeed");
  assert(replay.response.status === 200, "Idempotent DMT replay should succeed");
  assert(first.body.data.transaction.id === replay.body.data.transaction.id, "Idempotent replay should return the same transaction");

  const insufficient = await request("/api/transactions/dmt", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${login.body.token}`,
      "Idempotency-Key": `insufficient-${randomBytes(8).toString("hex")}`,
    },
    body: JSON.stringify({ amount: 999999 }),
  });
  assert(insufficient.response.status === 422, "Insufficient balance should return 422");

  const duplicateKey = `duplicate-${randomBytes(8).toString("hex")}`;
  const duplicateFirst = await request("/api/transactions/payout", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${login.body.token}`,
      "Idempotency-Key": duplicateKey,
    },
    body: JSON.stringify({ amount: 50 }),
  });
  const duplicateReplay = await request("/api/transactions/payout", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${login.body.token}`,
      "Idempotency-Key": duplicateKey,
    },
    body: JSON.stringify({ amount: 50 }),
  });
  assert(duplicateFirst.response.status === 200 && duplicateReplay.response.status === 200, "Duplicate idempotency key should replay");
  assert(duplicateFirst.body.data.transaction.id === duplicateReplay.body.data.transaction.id, "Duplicate replay should not create a second transaction");

  const logout = await request("/api/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken: login.body.refreshToken }),
  });
  assert(logout.response.status === 200 && logout.body.ok === true, "Logout should revoke the demo refresh session");

  const refreshAfterLogout = await request("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken: login.body.refreshToken }),
  });
  assert(refreshAfterLogout.response.status === 401, "Refresh after logout should fail");

  const expiredToken = signTestJwt(jwtSecret, {
    sub: "demo-9876543210",
    role: "Retailer",
    exp: Math.floor(Date.now() / 1000) - 1,
  });
  const expired = await request("/api/wallet", {
    headers: { Authorization: `Bearer ${expiredToken}` },
  });
  assert(expired.response.status === 401, "Expired access token should be rejected");

  console.log("API contract smoke PASS");
  } finally {
    server.kill("SIGTERM");
  }
}

main().catch((error) => {
  console.error(error);
  if (serverOutput) console.error(serverOutput);
  process.exitCode = 1;
});

async function waitForServer() {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`API server exited early:\n${serverOutput}`);
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {
      // Retry until the server is ready.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`API server did not become ready:\n${serverOutput}`);
}

async function assertRequest(path, label) {
  const result = await request(path);
  assert(result.response.status === 200, `${label} should return 200`);
  assert(result.body.ok === true, `${label} contract should contain ok=true`);
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const body = await response.json();
  return { response, body };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function signTestJwt(secret, payload) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${signature}`;
}
