# AGENTS.md — RetailFin Pro (Strict Multi-AI Constitution & Rule Gate)

> **Owner note (हिंदी):** यह फ़ाइल इस प्रोजेक्ट का सर्वोच्च कानून है। इसमें नियम सिर्फ लिखे नहीं हैं — `.githooks/` के अंदर ऑटोमेटिक प्रोग्राम (Git hooks) लगे हैं जो गलत फ़ोल्डर, अनचाही रिपोर्ट/नोट्स फ़ाइलें, बैकअप कॉपी, गुप्त टोकन या टूटे हुए कोड को **कमिट और पुश होने से ही रोक देते हैं**।

---

## 0. North-Star Goal (उद्देश्य — कभी मत भूलो)

**Build RetailFin Pro into a polished, reliable, customer-facing fintech website/platform and keep it perfectly organized.**
- Every change must serve this goal, an item in the **Approved Roadmap** inside `PROJECT-STATUS.md`, or a direct instruction from the owner.
- AI limits can run out at any moment and the owner switches AIs frequently. Therefore **GitHub + the single master folder on the owner's computer are the only memory and only sources of truth.**
- **Scope of updates is ONLY two places:** (1) Owner's computer folder below, and (2) GitHub repository `retailfin-pro`.
  - YouTube, social media, blogging sites, external hosting (Netlify/Vercel/surge), or any third-party uploads are **strictly out of scope and forbidden** unless the owner explicitly asks in writing later. Live publishing (GitHub Pages) is deferred until the owner explicitly approves it.

## 1. Project Identity & Zero-Deviation Boundaries (STRICT)

- **Project name:** RetailFin Pro (assisted fintech website & interactive demo)
- **ONLY Master Folder (no other location may be edited):**
  `C:\Users\Lenovo E530\Documents\fintech-website`
- **ONLY GitHub Remote:** `https://github.com/chouhantrade1986-glitch/retailfin-pro.git` (**Public**), branch `main`.
- **Absolute isolation (Workspace Isolation Rule):**
  - All file reads, writes, builds, and scripts must stay strictly inside `C:\Users\Lenovo E530\Documents\fintech-website`. Never access, modify, copy from, or reference sibling folders (such as **Electro Mart / `Electronic-Store`**) or parent directories.
  - NEVER work in `C:\Users\Lenovo E530\Documents\fintech website` (old folder with space), workspace copies, or any temporary clone. Work only in the master folder above.
- **One AI at a time:** Never run two AI coding sessions on this project concurrently. Owner switches AI by closing AI-1's session and starting AI-2.

## 2. Anti-Arbitrariness (No मनमानी) & Zero File/Report Sprawl Rules

AI sessions must never produce clutter or scattered documentation. The rule gate **mechanically blocks** violations:

1. **Allowed top-level items ONLY** (whitelist enforced by `.githooks/check-rules.mjs`):
   - Folders: `.git`, `.githooks`, `src`, `node_modules`, `dist`
   - Files: `.gitattributes`, `.gitignore`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `PROJECT-STATUS.md`, `NEW-AI-PROMPT.md`, `components.json`, `eslint.config.js`, `index.html`, `package.json`, `package-lock.json`, `postcss.config.js`, `tailwind.config.js`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `RetailFin-Website.bat`, `Start-Website.ps1`
   - **Anything else at project root is rejected** — no `reports/`, `docs/`, `notes/`, `backup/`, `old/`, `temp/`, `scratch/`, `app/` subfolders, no extra `.md` files, no `.txt` notes, no dated report files, no new scripts or `.bat` files without owner's explicit approval.
2. **No backup or duplicate files:** Never create `.bak`, `.orig`, `.old`, `.rej` or `*-copy.*` files inside the project. Use git history for backups.
3. **Single source of truth for status:** Write progress, notes, plans and session history **ONLY inside `PROJECT-STATUS.md`**. Do not create `SUMMARY.md`, `REPORT.md`, `HANDOFF.md`, `TODO.md`, `CHANGELOG.md`, or chat-summary files.
4. **Ideas vs Execution:** If you have a feature idea not requested by the owner, write it under `Owner Ideas (Not Approved Yet)` in `PROJECT-STATUS.md` — **do NOT build it** until approved.
5. **New files inside `src/`:** Keep component structure clean. Only allowed `src/` subfolders (enforced by `.githooks/check-rules.mjs`) are: `components/`, `sections/`, `pages/`, `layouts/`, `data/`, `hooks/`, `lib/`, `services/`, `types/`. Never create unapproved folders like `src/v2/` or `src/new-app/`.

## 3. Mandatory Session Start Sequence (Do This Before Any Edit)

Run these inside `C:\Users\Lenovo E530\Documents\fintech-website`:

1. `git config core.hooksPath .githooks` — activates the shared rule-gate hooks on this clone.
2. `git status` and `git pull --ff-only origin main` — get the exact latest state from GitHub. If pull fails or merge conflicts exist, **STOP and report to owner**; never force-merge or discard commits blindly.
3. Read `AGENTS.md` completely.
4. Read `PROJECT-STATUS.md` completely — Goal, Current State, In Progress, Next Action and Blockers.
5. Run `git log --oneline -5` to see recent commits from previous AIs.
6. Do NOT trust memory from a previous AI chat. Work from files + Git history only.

## 4. Incremental Checkpoint & Limit-Proof Handoff Rules

1. **Micro-Commit rule (small milestones only):** Complete one small, coherent feature/fix at a time (1–2 files or 1 Task ID from `PROJECT-STATUS.md`) and commit + push immediately — never wait until the end of a long session.
2. **Every milestone commit must include `PROJECT-STATUS.md` update** (enforced by pre-commit hook for `src/` changes) and pass `npm run build`.
3. **Commit & push immediately after verification:**
   - `git add <specific changed files>` (or `git add -A` only after running `npm run check:rules` — the pre-commit hook also enforces rules).
   - `git commit -m "<clear description>"` (pre-commit hook runs automatically).
   - `git push origin main` (pre-push hook runs `check:rules` and full `npm run build` automatically).
4. **Forced Handoff at ~75% limit OR when owner says "WIP Checkpoint करो" / "switch AI" / "stop":**
   - Stop starting new features immediately.
   - Make sure `npm run build` passes (fix small compile errors or cleanly undo only your own broken uncommitted lines — never `git reset --hard` on pushed work).
   - Update `PROJECT-STATUS.md` sections **In Progress / WIP Notes** with 3 mandatory items: (1) exact incomplete files/functions, (2) what is already completed, (3) exact next step/Task ID for the next AI; plus **Next Action** and **Session Log**.
   - Commit with `[WIP]` prefix and `git push origin main` before ending your turn. Never leave uncommitted work sitting only on disk at handoff.

## 5. Git & Push Safety Rules (Strict)

- **Never** use `git push --force` / `--force-with-lease`, `git reset --hard` on shared commits, `git rebase` on pushed commits, or `git clean -fdx`.
- **Never** commit `node_modules`, `dist`, `.env` or `.env.*` files.
- **Never** pass custom `http.extraHeader` auth tokens on the command line or write tokens into `.git/config`. Use standard `git push` (Git Credential Manager handles login).
- Branch of record is `main`. Do not create extra long-lived branches without owner approval.

## 6. Tech Stack, Build Gate & Coding Standards

- **Stack:** React 19 + TypeScript (strict) + Vite 7 + Tailwind CSS v3 + shadcn/ui (`src/components/ui/*`) + Lucide icons + Sonner toasts.
- **Strict TS:** `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` are ON.
  - Use `import type { ... }` for type-only imports; zero unused variables; no loose `any`.
- **Pre-push build & lint gate:** `npm run build` (`tsc -b && vite build`) must exit 0, and custom code in `src/` (outside `src/components/ui/`) must have 0 ESLint errors. Fix errors before pushing.
- **UI & interaction rules:**
  - No dead buttons or links. No `href="#"` placeholders (only real anchors to existing `id`s).
  - No internal design-audit commentary on the page (no "Audit Summary", "why this design is better", chat meta-discussion).
  - Responsive at 375px mobile with no horizontal overflow; touch targets ≥44px.
  - Use Lucide icons, not emojis. Keep brand palette (blue-600, slate-950, off-white `background`) and `font-display` headings unless owner asks for a rebrand.
  - Keep demo honesty: simulated payments/logins marked as demo; every browser `localStorage` key must use the `rfp_` prefix (e.g., `rfp_user`, `rfp_leads`, `rfp_wallet`, `rfp_ledger`) so storage never collides with other local apps.
  - Backend isolation (Phase 4): keep `.env` strictly inside `C:\Users\Lenovo E530\Documents\fintech-website` (never committed) and use a dedicated database name such as `retailfin_pro_db`.

## 10. Active DB/Auth Mode (Locked for M1)
- Default backend mode remains in-memory fallback for demo and local API smoke tests.
- Local MySQL live testing uses `MYSQL_HOST`/`DB_ENABLED=true` with database `retailfin_pro_db`.
- JWT/RBAC and hashed MPIN helpers are present; production OTP, refresh-token lifecycle, provider licensing and real credential issuance remain deferred.
- Frontend demo sessions use `rfp_user`; backend auth is authoritative once API mode is enabled.

## 7. Security (Public Repository — Zero Tolerance, Mechanically Enforced)

- Staged changes are scanned by the pre-commit hook for GitHub tokens (`ghp_`, `gho_`, `github_pat_`...), OpenAI-style keys (`sk-...`) and private keys.
- Never hardcode passwords, API keys, personal Aadhaar/PAN numbers or customer personal data in code or Markdown.
- `git remote -v` must always be the clean HTTPS URL of `retailfin-pro` — never a URL containing `@` tokens.

## 8. Local Server & Launcher Rules

- Owner launches local site via `RetailFin-Website.bat` in master folder (runs `Start-Website.ps1`).
- `Start-Website.ps1` selects a free port starting from `5188` and opens the browser only when HTML contains `RetailFin Pro`.
- Direct `npm run dev` uses Vite config port `5174` (to avoid conflicts with other local projects).
- Never touch or kill processes/ports of other projects (Kimi preview port 7100, Electro Mart, etc.).

## 9. Project Structure Map

- `src/data/content.ts` — all static content arrays (services, billers, role tabs, steps, FAQs, policies).
- `src/sections/` — `Header.tsx`, `Hero.tsx`, `Services.tsx`, `BillPayments.tsx`, `RolePanels.tsx`, `Earnings.tsx`, `Features.tsx`, `Onboarding.tsx`, `PartnerSection.tsx`, `FaqSection.tsx`, `Footer.tsx`.
- `src/components/` — `AuthDialog.tsx`, `InfoDialogs.tsx`, and `ui/` shadcn primitives (do not edit `ui/` primitives directly unless required).
- `src/App.tsx` — page assembly, shared modal state and session handling.
- `AGENTS.md` and `package.json` change policy: do not loosen the rule gate, remove hooks, or edit `ALLOWED_ROOT` whitelist on your own initiative. Changes to rules/hooks require explicit owner instruction.
