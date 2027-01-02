# Release QA — RetailFin Pro

## MySQL setup

1. Install/use MySQL 8 compatible server locally.
2. Create or confirm `retailfin_pro_db`.
3. From the project root, run:
   ```powershell
   mysql -u <db-user> -p < server/schema.sql
   ```
4. Copy `server/.env.example` to `server/.env` and set only local values:
   - `DB_ENABLED=true`
   - `MYSQL_HOST=127.0.0.1`
   - `DB_PORT=3306`
   - `DB_NAME=retailfin_pro_db`
   - `DB_USER=<local-user>`
   - `DB_PASSWORD=<local-password>`
   - `JWT_SECRET=<long-random-local-secret>`
   - `DEMO_MPIN_HASH=<generated-scrypt-hash>`
5. Start the API:
   ```powershell
   npm run server
   ```
6. Confirm `GET /api/health` reports `"mode":"mysql"` and `"dbReady":true`.

## DB-enabled live test checklist

- [ ] Health reports `mysql` and `dbReady=true`.
- [ ] Login creates/updates user and wallet rows in `retailfin_pro_db`.
- [ ] Wallet read matches the database balance.
- [ ] DMT/payout/wallet transfer inserts exactly one ledger row per idempotency key.
- [ ] Duplicate idempotency key returns the original transaction/reference.
- [ ] Insufficient balance returns 422 without wallet or ledger mutation.
- [ ] Failed DB transaction rolls back wallet and ledger changes.
- [ ] KYC/ticket writes and reads use the authenticated user boundary.
- [ ] Refresh/logout rotates/revokes refresh state.
- [ ] Expired access token is rejected.

## Provider sandbox checklist

- [ ] OTP provider contract returns challenge metadata without OTP echo.
- [ ] Payout provider returns a provider reference and pending/success/failed status.
- [ ] RD contract never returns or logs raw Aadhaar.
- [ ] Provider adapter mode is explicit in health/status.
- [ ] Licensed adapter can replace sandbox without modifying wallet/ledger transaction logic.

## Security and PII-redaction checklist

- [ ] No `.env`, API key, password, token or raw Aadhaar/PAN is committed.
- [ ] Audit logs contain request ID, action, outcome and role only; no authorization header or PII.
- [ ] KYC storage uses masked Aadhaar/GST identifiers and file metadata only.
- [ ] `rfp_` prefix is used for every browser localStorage key.
- [ ] JWT/RBAC are enforced on protected and admin routes.
- [ ] MPIN is verified with a server-side hash, never plain text.
- [ ] CORS origin allowlist is production-specific.

## Pre-launch release QA

- [ ] `npm run check:rules`
- [ ] `npm run lint`
- [ ] `npm run smoke:routes`
- [ ] `npm run test:api`
- [ ] `npm run build`
- [ ] 58mm thermal receipt print test on target printer.
- [ ] Mobile 375px layout and keyboard/accessibility pass.
- [ ] Wallet/ledger reconciliation passes in both in-memory and MySQL modes.
- [ ] Backup/restore and DB migration dry-run completed.
- [ ] Licensed API/RD agreements and credentials are approved before enabling live providers.
