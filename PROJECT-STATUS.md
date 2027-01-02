# PROJECT-STATUS.md — Live Project Memory & Goal Tracker

> **Rule for every AI:** After `git pull` and activating hooks (`git config core.hooksPath .githooks`), read this whole file before editing. Update this file (and stage it) with EVERY commit that touches `src/` or project behavior. This is the ONLY status/notes/report file allowed in the project.

---

## 1. North-Star Goal & Direction (मार्गदर्शन)
- **Goal:** Build RetailFin Pro into a polished, reliable, customer-facing fintech website/platform — clean design, working interactive flows, bug-free code — while keeping the project structure strictly disciplined.
- **Updates go ONLY to:** (1) `C:\Users\Lenovo E530\Documents\fintech-website` (owner's computer) and (2) GitHub `retailfin-pro` (`main`).
- **Out of scope / forbidden unless owner explicitly asks:** YouTube, social media, external hosts (Netlify/Vercel), or publishing the site online. Live publishing is deferred until owner approves.
- **Protected separate project:** Electro Mart / `Electronic-Store` — never touch, reference for edits, or run interference on it.

## 2. Snapshot
- **Last updated:** 2027-01-02 (Locked Vite dev port `5174`, `rfp_` storage prefix, `retailfin_pro_db` DB convention, and strict Workspace Isolation Rule)
- **Branch:** `main`
- **GitHub repo:** `https://github.com/chouhantrade1986-glitch/retailfin-pro` (Public)
- **Build health:** Production-Ready Frontend v1.0 — `check:rules`, full ESLint, route smoke, and `npm run build` pass

## 3. Current State (What Works Right Now)
Frontend-only working website built with React 19 + TypeScript + Vite + Tailwind v3 + shadcn/ui. Verified earlier in real Chromium (11/11 checks, 0 console errors, 0 mobile horizontal overflow at 375px).

Implemented features:
- Sticky header with real anchor nav, mobile slide-over menu, demo Login/Sign Up dialog (validation, `localStorage` `rfp_user`, logout).
- Interactive Hero dashboard preview: demo DMT money transfer (updates wallet balance, commission earnings, recent activity), card cash collection, wallet top-up, balance hide/show toggle.
- 8 service cards with detail dialogs and CTA that pre-fills Partner Lead Form dropdown.
- BBPS Bill Payment demo: category cards/dropdown, Fetch Bill simulation, Pay Bill, success receipt card, downloadable `.txt` receipt.
- Role-based panels (Retailer / Distributor / Admin tabs), Earnings calculator with sliders and presets, Features + trust card, 5-step onboarding grid, Partner Lead Form (`localStorage` `rfp_leads` + reference ID), FAQ accordion, Footer policy dialogs.
- Local launcher: `RetailFin-Website.bat` + `Start-Website.ps1` in project root — double-click opens PowerShell server on a free port from 5188+ and auto-opens browser only when page contains `RetailFin Pro`.
- Multi-AI governance + mechanical rule gates: `AGENTS.md`, `CLAUDE.md`, `NEW-AI-PROMPT.md`, `PROJECT-STATUS.md` and `.githooks/` (pre-commit rule check + pre-push build & remote check).

## 4. In Progress / WIP Notes
- **None.** Clean, committed state at this checkpoint.

## 5. Approved Roadmap & Next Action
- **Next Action:** Production-Ready Frontend v1.0 is complete; future licensed APIs/backend deployment require explicit owner approval.
- **Locked M1 Direction:** Move-to-Bank / Payout with commission slab first; 58mm thermal receipt (print CSS); in-memory fallback remains default, while local MySQL `retailfin_pro_db` is the primary live-test mode.
- **Joint Roadmap:** Step A market-standard GST-free counter UX/receipt cleanup; Step B local MySQL verification; Step C auth/release prep; Step D licensed partner gate. See [docs/ROADMAP.md](./docs/ROADMAP.md).
- **Step B/C Status:** Node `db:init` and opt-in `test:api:db` are available; local MySQL live verification remains environment-dependent. Step C auth/release hardening includes strong JWT secret, CORS/HTTPS and per-user MPIN hash requirements.
- **Approved Roadmap (Owner Approved):**
  - **Phase 1 (Quick UX/Session Polish + Shared State):**
    - `[x] P1.1`: Save `city` in `AuthDialog` (`rfp_user`), fix `operator-name` A11y in `BillPayments`, add `setTimeout` unmount cleanup.
    - `[x] P1.2`: Shared demo wallet & transaction ledger state (`rfp_wallet`, `rfp_ledger`) connected across `Hero` and `BillPayments`.
  - **Phase 2 (Full Role-Based Dashboard App Shell):**
    - `[x] P2.1`: `react-router` `/app/*` routes + Sidebar/Topbar App Shell (`src/layouts/`, `src/pages/`).
    - `[x] P2.2`: Retailer views (DMT, AEPS, BBPS, Mobile/DTH Recharge, Move-to-Bank Payout, Filterable Passbook/Ledger).
    - `[x] P2.3`: Distributor view (Retailer Onboarding, Wallet Fund Transfer, Commission) & Admin view (KYC Approval, Fund Requests, Dispute Tickets).
  - **Phase 3 (Digital KYC & Extended Services UI):**
    - `[x] P3.1`: Digital KYC document upload flow with masked ID display (`rfp_kyc`).
    - `[x] P3.2`: Credit Card / Education BBPS categories, Travel & Insurance/Loan lead modules, and Support Ticket flow (`rfp_tickets`).
  - **Phase 4 (Backend API, Database & Live Fintech Integration — Requires explicit owner approval):**
    - `[x] P4.1`: Production API client contract, demo MPIN guard, `.env.example`, and deployment readiness guidance (`retailfin_pro_db` backend remains externally provisioned).
    - `[x] P4.2`: Final QA, route aliases, API/database blueprint, release polish and production frontend readiness.
    - `[ ] P4.3`: *(Deferred)* Real licensed Fintech APIs and GitHub Pages live publishing require explicit owner approval.

## 6. Owner Ideas (Not Approved Yet — Do NOT Build Without Owner Approval)
- *(Empty)* — AIs write future suggestions here in 1 line each instead of building them arbitrarily.

## 7. Blockers
- None.

## 8. Session Log (Append Newest Entry at Top)
| Date | AI / Agent | Summary of Changes | Build Verified? |
| --- | --- | --- | --- |
| 2027-01-02 | Copilot | Fixed header My Account drawer, added DMT customer metadata and 58mm ledger/DMT receipt printing with masked account details. | Yes (`check:rules` + full ESLint + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | Step C: Added Node/mysql2 schema initializer, opt-in DB API smoke mode, strong JWT/CORS/HTTPS release guidance and roadmap status updates. | Yes (`check:rules` + full ESLint + route smoke + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | Market-standard counter polish: removed mandatory GST from payout receipt flow, made KYC GST optional, added shop/beneficiary/masked-account receipt fields and joint roadmap. | Yes (`check:rules` + full ESLint + route smoke + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | M3: Added sandbox OTP/payout/RD provider contracts, release QA documentation and provider contract smoke coverage. | Yes (`check:rules` + full ESLint + route smoke + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | M2: Added authoritative DB wallet/ledger reads, JWT expiry/refresh/logout, per-user MPIN verification and frontend session expiry synchronization. | Yes (`check:rules` + full ESLint + route smoke + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | M1 slice 2: Added payout/DMT reconciliation states, duplicate retry protection and ledger thermal receipt actions; API smoke now covers insufficient balance and duplicate idempotency replay. | Yes (`check:rules` + full ESLint + route smoke + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | M1 first slice: Move-to-Bank commission/net-debit flow and 58mm thermal receipt component; aligned DB/auth documentation with local MySQL live-test and in-memory fallback modes. | Yes (`check:rules` + full ESLint + route smoke + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | Fixed admin demo session hydration flicker with explicit loading/access UI, and added live MySQL persistence paths for wallet, transactions, KYC, tickets with in-memory fallback. | Yes (`check:rules` + full ESLint + route smoke + `npm run test:api` + `npm run build`) |
| 2027-01-02 | Copilot | R3 phase 1: Strengthened secret/rfp storage gate checks and added API contract smoke tests for health, auth/RBAC denial, MPIN and idempotency replay. | Yes (`check:rules` + full ESLint + route smoke + `npm run build` + `npm run test:api`) |
| 2027-01-02 | Copilot | R2 phase 2: Added bearer/idempotency/timeout/abort/structured errors to API client and privacy-safe structured audit logs for auth, transactions and admin actions. | Yes (`check:rules` + full ESLint + route smoke + `npm run build`) |
| 2027-01-02 | Copilot | R2 phase 1: Added JWT/session middleware, role guard, hashed MPIN verification helper and frontend role-aware routes for distributor/admin/KYC. | Yes (`check:rules` + full ESLint + route smoke + `npm run build` + auth/MPIN smoke) |
| 2027-01-02 | Copilot | Added GST state-code 25/31/38, negative taxable rounding guards, GST/wallet cross-tab sync, MPIN guards for AEPS/Hero DMT, and MySQL pool + idempotency starter transaction guard. | Yes (`check:rules` + full ESLint + route smoke + `npm run build` + backend health/idempotency smoke) |
| 2027-01-02 | Copilot | Added Node.js/Express/MySQL starter backend in `server/`, matching API contract routes, `retailfin_pro_db` schema, environment template and health smoke verification. | Yes (`check:rules` + full ESLint + `npm run build` + `/api/health`) |
| 2027-01-02 | Copilot | P4.2: Completed route aliases/smoke verification, API/database schema blueprint, lazy route loading and release polish for Production-Ready Frontend v1.0. | Yes (`check:rules` + full ESLint + route smoke + `npm run build`) |
| 2027-01-02 | Copilot | P4.1: Added API client abstraction, placeholder env contract, deployment guide, and MPIN guards for DMT/payout/wallet transfer. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | P3.2: Added Credit Card/Education BBPS and Travel/Insurance/Loan demo leads, plus `rfp_tickets` support ticket creation/status view synced with Admin dispute queue. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | Added mandatory GSTIN format validation, state-code supply detection, masked GST profiles, GST document metadata, Admin GST status and demo GST/TDS/TCS invoice breakdown. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | P3.1: Added masked Aadhaar digital KYC upload demo and routed submissions into the Admin `rfp_kyc` queue. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | P2.3: Added Distributor onboarding/fund/commission views and Admin masked-KYC, fund approval, and dispute resolution views using `rfp_`-prefixed demo storage. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | P2.2: Added working Retailer DMT/AEPS, Mobile/DTH Recharge, Move-to-Bank Payout and filterable CSV/print passbook pages connected to shared demo wallet. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | P2.1: Added `react-router` `/app/*` routes, responsive Sidebar/Topbar App Shell, overview and role placeholder routes. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | P1.2: Added shared demo wallet/ledger provider with `rfp_wallet` and `rfp_ledger`, connected Hero actions and BBPS debit with insufficient-balance handling. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Copilot | P1.1: Persisted signup city in `SessionUser`/`rfp_user`, fixed operator label association, and added unmount cleanup for all requested `setTimeout` timers. | Yes (`npm run check:rules` + ESLint + `npm run build`) |
| 2027-01-02 | Gemini | Set Vite dev port to `5174` (`vite.config.ts`), documented `rfp_` `localStorage` prefix, `retailfin_pro_db` DB name, and strict Workspace Isolation Rule in `AGENTS.md` | Yes (`npm run build` + `check:rules`) |
| 2027-01-02 | Gemini | Phase 0: Fixed 2 ESLint `set-state-in-effect` errors (`AuthDialog.tsx`, `PartnerSection.tsx`), added `src/` subfolder whitelist to `.githooks/check-rules.mjs`, added Micro-Commit & Forced Handoff rules to `AGENTS.md`, and added Task ID roadmap (`T0`–`T9`) to `PROJECT-STATUS.md` | Yes (`npm run build` + `check:rules` + custom lint) |
| 2026-12-26 | Kimi | Added mechanical Git rule gates (`.githooks/` + `core.hooksPath`), strict top-level file whitelist, anti-report-sprawl & secret blocks, North-Star goal section in status file; clarified GitHub + computer only | Yes (pre-push build passed) |
| 2026-12-26 | Kimi | Added multi-AI governance files (`AGENTS.md`, `CLAUDE.md`, `PROJECT-STATUS.md`, `NEW-AI-PROMPT.md`) | Yes (`275f5f8`) |
| 2026-12-26 | Kimi | Added double-click launcher scripts (`RetailFin-Website.bat`, `Start-Website.ps1`) | Yes (`77f9f00`) |
| 2026-12-26 | Kimi | Initial complete React + TS + Tailwind + shadcn website built and browser-tested (`b0c81f3`) | Yes (11/11 checks) |
