# RetailFin Pro — Joint Roadmap

## Step A — Current / Polish (Done)

- Market-standard GST-free counter UX.
- 58mm thermal receipt with shop/agent name, masked account, UTR/RRN, amount and status.
- Commission/TDS remains in passbook/statement, while GST remains optional.

## Step B — Local DB Verification

- Run `server/schema.sql` against local `retailfin_pro_db`.
- Enable `DB_ENABLED=true` with `MYSQL_HOST`.
- Verify wallet, ledger, idempotency, auth and ticket reconciliation end-to-end.
- Keep in-memory fallback for demo/API smoke tests.

## Step C — Auth & Release Prep

- Production `.env` with JWT secret, per-user MPIN hashes and CORS/HTTPS allowlists.
- Complete refresh/logout and session expiry checks.
- Walk through `docs/RELEASE-QA.md` before release.

## Step D — Licensed Partner Gate

- Do not enable live licensed fintech or RD providers before written approval and credentials.
- Add sandbox/live implementations behind `server/src/providers` contracts.
- Keep core wallet/ledger logic unchanged while swapping provider adapters.
