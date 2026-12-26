# AGENTS.md — RetailFin Pro (Strict Multi-AI Working Rules)

> **Owner note (हिंदी):** यह फ़ाइल इस प्रोजेक्ट पर काम करने वाले हर AI का पालन करने वाला मुख्य नियम-पुस्तक है। हर AI को सबसे पहले `AGENTS.md` और `PROJECT-STATUS.md` पढ़ना है। रिपॉज़िटरी Public है — इसलिए कोई भी पासवर्ड, टोकन या API कुंजी कभी किसी फ़ाइल में नहीं लिखी जाएगी।

---

## 1. Project Identity & Boundaries (STRICT)

- **Project name:** RetailFin Pro (assisted fintech marketing + interactive demo website)
- **Single Master Folder (ONLY place to edit files):**
  `C:\Users\Lenovo E530\Documents\fintech-website`
- **GitHub Repository:** `https://github.com/chouhantrade1986-glitch/retailfin-pro` (**Public**), default branch `main`.
- **ABSOLUTE ISOLATION RULE:** Never read, create, modify, move or delete files outside this master folder.
  - **NEVER touch Electro Mart / `Electronic-Store` / any ElectroMart shortcut or folder.** It is a completely separate project.
  - Do NOT work in the old `C:\Users\Lenovo E530\Documents\fintech website` (space in name) folder or any other scratch copy.
- **SINGLE AI AT A TIME:** Never run two AI coding sessions on this project simultaneously. Only one AI edits and pushes at a time.

## 2. Mandatory Session Start Sequence (Do This Before Any Edit)

1. Run `git status` and `git pull --ff-only origin main` inside the master folder to get the latest committed state.
2. Read this file (`AGENTS.md`) completely.
3. Read `PROJECT-STATUS.md` completely — especially **Current State**, **Next Action** and **Blockers / WIP Notes**.
4. Check `git log --oneline -5` to see what previous AIs just committed.
5. Do NOT rely on memory from any earlier chat or AI session. The files in this repo and Git history are the only truth.
6. Resume work from the exact **Next Action** in `PROJECT-STATUS.md` (or the owner's new explicit instruction, which takes priority — update `PROJECT-STATUS.md` to reflect it).

## 3. Incremental Checkpoint & Limit-Proof Handoff Rules (MOST IMPORTANT)

AI usage limits can run out at any moment. To make switching to another AI seamless:

1. **Break work into small, self-contained milestones** (one feature or fix at a time).
2. **Commit & push at EVERY completed milestone — never batch huge work:**
   - Run `npm run build` first and make sure it passes with zero errors.
   - Update `PROJECT-STATUS.md` (what is done, files changed, what is in progress, exact next step).
   - `git add -A` → `git commit -m "<clear description>"` → `git push origin main`.
3. **If you sense limit/context running low or the owner says "stop/switch AI":**
   - Stop starting new features immediately.
   - Bring code to a compiling state (`npm run build` must pass; if broken, fix minimally or revert only your own broken uncommitted snippet safely).
   - Update `PROJECT-STATUS.md` with exact `In Progress / WIP` details: file names, what is half-done, and exact remaining steps.
   - Commit with `[WIP]` prefix (if incomplete) and `git push origin main` so nothing is lost locally.
4. **NEVER use `git push --force`, `git reset --hard` on pushed commits, or rewrite shared history.** Never delete another AI's commits.

## 4. Tech Stack & Coding Standards

- **Stack:** React 19 + TypeScript (strict) + Vite 7 + Tailwind CSS v3 + shadcn/ui + Lucide icons + Sonner toasts.
- **Strict TypeScript rules (`tsconfig.app.json`):** `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`.
  - Always use `import type { ... }` for type-only imports.
  - No unused variables/imports; no `any` unless absolutely unavoidable and documented.
- **Path alias:** `@/` maps to `src/`.
- **UI rules:**
  - Every button and link must do something real (handler, real anchor to an existing `id`, or dialog). No `href="#"` placeholders and no dead buttons.
  - Responsive down to 375px mobile width with no horizontal overflow. Touch targets ≥44px.
  - Use Lucide icons, not emojis as icons. Keep brand colors (blue-600 `#2563EB` family, slate-950 dark surfaces) and typography (`font-display` for headings, default DM Sans body).
  - Customer-facing copy only — never put internal design-audit commentary ("Audit summary", "why this design is better", meta discussion) on the page.
- **File structure:**
  - `src/data/content.ts` — all static copy (services, billers, role tabs, steps, FAQs, policy text). Edit here for content changes.
  - `src/sections/` — one component per homepage section (`Header`, `Hero`, `Services`, `BillPayments`, `RolePanels`, `Earnings`, `Features`, `Onboarding`, `PartnerSection`, `FaqSection`, `Footer`).
  - `src/components/` — modals (`AuthDialog.tsx`, `InfoDialogs.tsx`) and `src/components/ui/*` (shadcn primitives; avoid editing ui primitives directly unless needed).
  - `src/App.tsx` — page composition and shared modal/session state.

## 5. Quality Gate (Must Pass Before Every Push)

1. `npm run build` (`tsc -b && vite build`) exits with code 0.
2. No broken internal anchor links (`#section` must have a matching `id`).
3. No new browser console errors introduced (if browser testing tools are available, run a quick check).
4. `PROJECT-STATUS.md` is updated and accurate — this file is part of every commit.

## 6. Security & Git Hygiene (Public Repo — Zero Tolerance)

- **NEVER** put passwords, personal access tokens, API keys, `.env` values, Aadhaar/PAN real numbers or customer PII into code, commits, Markdown files or screenshots.
- **NEVER** embed a token in the git remote URL (`git remote -v` must show clean `https://github.com/chouhantrade1986-glitch/retailfin-pro.git`).
- `node_modules`, `dist`, and `.env` files must stay untracked (already in `.gitignore`; never force-add them).
- Local demo data lives in browser `localStorage` (`rfp_user`, `rfp_leads`) — keep UI honest by marking simulated transactions as demo.

## 7. Local Server & Launcher Rules

- **Launcher for owner:** `RetailFin-Website.bat` (double-click) in the project root, which runs `Start-Website.ps1`.
- `Start-Website.ps1` picks a free port starting at `5188` (`5188`–`5219`), runs `npm run dev -- --port <port> --strictPort` and opens the browser only when the served HTML contains `RetailFin Pro`.
- Do NOT modify ports or kill processes used by other apps (especially port 7100 / Kimi preview or Electro Mart's servers).
- Running `npm run dev` directly starts Vite on its configured default port `3000` unless `--port` is passed.

## 8. Git Push Method for AI Assistants

- Use standard `git push origin main` (Git Credential Manager handles login on this machine).
- If non-interactive mode is needed, never write credentials to disk or print them to stdout; do not pass custom auth headers that could cause GCM to erase cached credentials on a 401.
