# RetailFin Pro — Fintech Partner Website

A responsive fintech marketing and interactive demo website for an assisted-banking platform (DMT money transfer, AEPS, BBPS utility bill payments, PAN services and retailer wallet).

Built from the concept file `audited_fintech_website_best_design.jsx` — redesigned with customer-facing copy (all internal design-audit commentary removed), real brand typography and interactive flows.

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v3 + shadcn/ui (Radix UI primitives)
- Lucide icons + Sonner toast notifications

## Getting Started
```bash
npm install
npm run dev      # start dev server (supports --host and --port flags)
npm run build    # type-check and build production bundle to dist/
npm run preview  # preview production build locally
```

## Deployment Readiness
- Keep real secrets in the deployment platform or an ignored local `.env`; never commit `.env`.
- Copy `.env.example` to `.env` for local configuration. Default `VITE_API_MODE=local` keeps the UI on the demo/localStorage flow.
- Set `VITE_API_MODE=api` and `VITE_API_BASE_URL` only when an authenticated Node/Express API is deployed.
- The browser API contract is defined by `src/lib/apiClient.ts`. Production API endpoints must enforce authentication, authorization, idempotency and server-side MPIN verification.
- Planned MySQL database: `retailfin_pro_db`. Do not store real Aadhaar/PAN values or secrets in browser storage or public logs.
- Database/auth status: demo mode uses the safe in-memory fallback; local live testing enables MySQL with `DB_ENABLED=true` and `MYSQL_HOST`. JWT/RBAC and hashed MPIN verification are starter contracts; real OTP/provider lifecycle remains deferred.
- Run `npm run check:rules`, `npm run build`, and smoke-test `/app`, `/app/retailer`, `/app/kyc`, `/app/admin`, `/app/extended`, and `/app/support` before deployment.
- Production deploy the `dist/` directory behind HTTPS. Configure SPA fallback/rewrite to `index.html` for `/app/*` routes.

## Backend Blueprint — `retailfin_pro_db`

The frontend contract in `src/lib/apiClient.ts` is designed to map to an authenticated Node.js + Express API backed by MySQL. Production secrets, MPIN hashes and licensed-provider credentials belong only in server environment variables.

### Core schema

```sql
CREATE DATABASE retailfin_pro_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE users (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  mobile VARCHAR(10) NOT NULL UNIQUE,
  role ENUM('Retailer','Distributor','Admin') NOT NULL,
  mpin_hash VARBINARY(72) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wallet (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  balance_minor BIGINT UNSIGNED NOT NULL DEFAULT 0,
  version BIGINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE ledger (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  external_id VARCHAR(64) NOT NULL UNIQUE,
  service VARCHAR(80) NOT NULL,
  amount_minor BIGINT UNSIGNED NOT NULL,
  type ENUM('credit','debit') NOT NULL,
  status ENUM('Pending','Success','Failed') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ledger_user (user_id, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE kyc_gst_profiles (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  masked_aadhaar VARCHAR(32) NOT NULL,
  gstin_masked VARCHAR(24) NOT NULL,
  state_code CHAR(2) NOT NULL,
  document_metadata JSON NOT NULL,
  kyc_status ENUM('Pending Verification','Approved','Rejected') NOT NULL,
  gst_status ENUM('Pending GST Verification','Verified','Rejected') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE tickets (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  subject VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('Open','Resolved') NOT NULL DEFAULT 'Open',
  resolution_note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### API endpoint blueprint

- `POST /api/auth/login` — OTP/credential challenge; never log credentials.
- `POST /api/auth/mpin` — verify 4-digit MPIN hash server-side.
- `GET /api/wallet`, `GET /api/ledger` — authenticated wallet and ledger reads.
- `POST /api/transactions/dmt`, `/payout`, `/wallet-transfer` — authenticated, idempotency-keyed, MPIN-confirmed, transactional debit/credit with ledger insert.
- `POST /api/kyc`, `GET /api/kyc`, `PATCH /api/kyc/:id/status` — masked identity metadata only.
- `GET|POST /api/gst-profiles`, `PATCH /api/gst-profiles/:id/status` — GST format/state verification workflow.
- `GET|POST /api/tickets`, `PATCH /api/tickets/:id` — support/dispute status and resolution updates.

Production controls: HTTPS/TLS, CORS allowlist, rate limits, request validation, audit logs without PII/secrets, idempotency keys, database transactions, optimistic wallet version checks, and server-side MPIN verification.

### Route smoke matrix

The release smoke check covers `/`, `/app/dashboard`, `/app/banking`, `/app/recharge`, `/app/ledger`, `/app/kyc`, `/app/extended`, `/app/support`, `/app/distributor`, `/app/admin`, plus existing `/app/retailer/*` routes.

## Starter Backend

The initial Express/MySQL backend skeleton is in `server/`:

```bash
npm run server        # start the starter API on http://localhost:3000
npm run server:dev    # start with Node watch mode
```

- `server/schema.sql` creates `retailfin_pro_db` and the Users, Wallet, Ledger, KYC_GST_Profiles, and Tickets tables.
- `server/src/index.js` provides `/api/health`, authenticated starter routes, optional MySQL persistence and safe in-memory fallback matching `src/lib/apiClient.ts`.
- Copy `server/.env.example` to `server/.env` for local configuration. The real database credentials must remain local and ignored.
- Default local smoke tests use the in-memory fallback. Set `DB_ENABLED=true` and `MYSQL_HOST` for live local MySQL testing against `retailfin_pro_db`; production still requires complete auth lifecycle, transaction hardening and licensed provider integration.

## Sections & Interactive Features
- **Header** — sticky navigation, mobile slide-over menu, demo Login / Sign Up modal with validation and local session persistence.
- **Hero + Live Dashboard Preview** — try demo DMT money transfers (updates wallet balance, commission earnings and activity feed), card cash collection, wallet top-up and balance hide/show toggle.
- **Services Grid** — 8 core services; "Explore service" opens a detail dialog with features and partner benefits.
- **BBPS Bill Payment Demo** — select biller category, fetch simulated bill, pay and download a `.txt` customer receipt. No real money is charged.
- **Role-Based Panels** — Retailer, Distributor and Admin tabs with illustrative dashboards.
- **Earnings Calculator** — interactive sliders for daily transaction count and average commission plus quick outlet presets.
- **Partner Lead Form** — client-side validation; submissions are stored in the browser's `localStorage` (`rfp_leads`) with a reference ID.
- **FAQ Accordion & Policy Dialogs** — accessible keyboard-operable disclosure and modal components.

## Project Structure
```
src/
  components/    # AuthDialog, ServiceDialog, PolicyDialog + shadcn/ui primitives
  data/          # content.ts — services, billers, roles, steps, FAQs, policy text
  sections/      # Header, Hero, Services, BillPayments, RolePanels, Earnings,
                 # Features, Onboarding, PartnerSection, FaqSection, Footer
  App.tsx        # Page composition and shared modal/session state
```

## Notes
- The frontend demo uses `rfp_`-prefixed localStorage keys. Login, transactions and leads are simulated in the browser until the production API is enabled.
- High-value demo actions use a 4-digit MPIN confirmation guard. This is UI-only demo protection; production MPIN must be verified server-side.
- Fonts (`Plus Jakarta Sans` and `DM Sans`) are loaded from Google Fonts with system fallbacks.
