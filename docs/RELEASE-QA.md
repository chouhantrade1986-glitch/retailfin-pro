# Release QA — RetailFin Pro

## MySQL setup

1. Install/use MySQL 8 compatible server locally.
2. Create or confirm `retailfin_pro_db`.
3. Without `mysql.exe`, set `MYSQL_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`, then run:
   ```powershell
   npm run db:init
   ```
   The Node initializer reads `server/schema.sql` and creates all tables through `mysql2`.
4. CLI users may alternatively run:
   ```powershell
   mysql -u <db-user> -p < server/schema.sql
   ```
5. Copy `server/.env.example` to `server/.env` and set only local values:
   - `DB_ENABLED=true`
   - `MYSQL_HOST=127.0.0.1`
   - `DB_PORT=3306`
   - `DB_NAME=retailfin_pro_db`
   - `DB_USER=<local-user>`
   - `DB_PASSWORD=<local-password>`
   - `JWT_SECRET=<generate with: openssl rand -base64 48>`
   - `DEMO_MPIN_HASH=<generate server-side scrypt salt:key; never commit it>`
   - `CORS_ORIGIN=https://<approved-production-host>`
6. Start the API:
   ```powershell
   npm run server
   ```
7. Confirm `GET /api/health` reports `"mode":"mysql"` and `"dbReady":true`.
8. Run `npm run test:api:db` for authenticated DB-mode smoke tests.

## DB-enabled live test checklist

- [ ] Health reports `mysql` and `dbReady=true`.
- [ ] `npm run db:init` succeeds using only `MYSQL_*`/`DB_*` environment values.
- [ ] `npm run test:api:db` passes against `retailfin_pro_db`.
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
- [ ] HTTPS/TLS terminates at a trusted reverse proxy/load balancer.
- [ ] `JWT_SECRET` is long, random, environment-managed and rotated through a secure process.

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
