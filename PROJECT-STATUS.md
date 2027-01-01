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
- **Build health:** Passing (`npm run build` passes via pre-push hook)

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
- **Next Action:** Awaiting owner's go-ahead to start **Phase 1 (App Shell & Routing)** or pick Task `T1` below. Every AI must follow Task IDs in order and update status (`[ ]` -> `[~]` -> `[x]`).
- **Approved Backlog (Task-by-Task Roadmap):**
  - **Phase 1 — Full App Shell & Routing:**
    - `[ ] T0`: Add `react-router` `/app/*` portal routes + Sidebar/Topbar App Shell layout (`src/layouts/`, `src/pages/`).
  - **Phase 2 — Finkeda-Style Retailer Portal Pages (Demo/Interactive):**
    - `[ ] T1`: AEPS & mATM workflow page (biometric/card simulation + receipt).
    - `[ ] T2`: Mobile/DTH Recharge + Credit Card & Education Bill Pay page.
    - `[ ] T3`: Wallet Load Request + Move-to-Bank (Payout) + Passbook/Ledger page.
    - `[ ] T4`: Travel Booking + Insurance/Loans lead page + Support Ticket page.
  - **Phase 3 — Distributor & Admin Full Panels:**
    - `[ ] T5`: Distributor Panel (Onboard Retailer, Fund Transfer, Team Commission).
    - `[ ] T6`: Admin Panel (KYC Approval, Wallet Request Approval, Commission Slabs).
  - **Phase 4 — Backend, Live APIs & Publishing (Requires explicit owner approval):**
    - `[ ] T7`: Real backend API for auth/OTP, KYC, leads and transactions (never store secrets in this public repo).
    - `[ ] T8`: Brand name / logo / color customization per owner's business identity.
    - `[ ] T9`: *(Deferred by owner)* GitHub Pages auto-live workflow — do not enable until owner explicitly says to go live.

## 6. Owner Ideas (Not Approved Yet — Do NOT Build Without Owner Approval)
- *(Empty)* — AIs write future suggestions here in 1 line each instead of building them arbitrarily.

## 7. Blockers
- None.

## 8. Session Log (Append Newest Entry at Top)
| Date | AI / Agent | Summary of Changes | Build Verified? |
| --- | --- | --- | --- |
| 2027-01-02 | Gemini | Set Vite dev port to `5174` (`vite.config.ts`), documented `rfp_` `localStorage` prefix, `retailfin_pro_db` DB name, and strict Workspace Isolation Rule in `AGENTS.md` | Yes (`npm run build` + `check:rules`) |
| 2027-01-02 | Gemini | Phase 0: Fixed 2 ESLint `set-state-in-effect` errors (`AuthDialog.tsx`, `PartnerSection.tsx`), added `src/` subfolder whitelist to `.githooks/check-rules.mjs`, added Micro-Commit & Forced Handoff rules to `AGENTS.md`, and added Task ID roadmap (`T0`–`T9`) to `PROJECT-STATUS.md` | Yes (`npm run build` + `check:rules` + custom lint) |
| 2026-12-26 | Kimi | Added mechanical Git rule gates (`.githooks/` + `core.hooksPath`), strict top-level file whitelist, anti-report-sprawl & secret blocks, North-Star goal section in status file; clarified GitHub + computer only | Yes (pre-push build passed) |
| 2026-12-26 | Kimi | Added multi-AI governance files (`AGENTS.md`, `CLAUDE.md`, `PROJECT-STATUS.md`, `NEW-AI-PROMPT.md`) | Yes (`275f5f8`) |
| 2026-12-26 | Kimi | Added double-click launcher scripts (`RetailFin-Website.bat`, `Start-Website.ps1`) | Yes (`77f9f00`) |
| 2026-12-26 | Kimi | Initial complete React + TS + Tailwind + shadcn website built and browser-tested (`b0c81f3`) | Yes (11/11 checks) |
