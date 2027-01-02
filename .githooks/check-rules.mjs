#!/usr/bin/env node
// Mechanical rule gate for RetailFin Pro (runs on every commit and on demand).
// Blocks: wrong folder, wrong repo, extra folders/files, report sprawl, secrets, missing status updates.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const EXPECTED_ROOT = path.resolve("C:\\Users\\Lenovo E530\\Documents\\fintech-website");
const EXPECTED_REMOTE = "https://github.com/chouhantrade1986-glitch/retailfin-pro.git";

const ALLOWED_ROOT = new Set([
  ".git", ".githooks", ".gitattributes", ".gitignore", ".env.example",
  "agents.md", "claude.md", "readme.md", "project-status.md", "new-ai-prompt.md",
  "components.json", "eslint.config.js", "index.html",
  "node_modules", "package-lock.json", "package.json", "postcss.config.js",
  "src", "server", "docs", "tailwind.config.js", "tsconfig.app.json", "tsconfig.json", "tsconfig.node.json",
  "vite.config.ts", "retailfin-website.bat", "start-website.ps1", "dist",
]);

const ALLOWED_MD = new Set([
  "AGENTS.md", "CLAUDE.md", "README.md", "PROJECT-STATUS.md", "NEW-AI-PROMPT.md",
]);

const ALLOWED_DOCS_FILES = new Set(["RELEASE-QA.md", "ROADMAP.md"]);

const ALLOWED_SRC_DIRS = new Set([
  "components", "sections", "pages", "layouts", "data", "hooks", "lib", "services", "types",
]);

function git(args, allowFail = false) {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (err) {
    if (allowFail) return "";
    throw err;
  }
}

const allMode = process.argv.includes("--all");
const errors = [];

const repoRoot = path.resolve(git(["rev-parse", "--show-toplevel"]));
if (repoRoot.toLowerCase() !== EXPECTED_ROOT.toLowerCase()) {
  errors.push(
    `WRONG FOLDER: Git repo is at "${repoRoot}", but the ONLY allowed master folder is "${EXPECTED_ROOT}". Do not create or work in copies.`
  );
}

const remote = git(["config", "--get", "remote.origin.url"], true);
if (remote && remote !== EXPECTED_REMOTE) {
  errors.push(`WRONG REMOTE: origin is "${remote}", expected "${EXPECTED_REMOTE}". Never push to another project's repository.`);
}

// 1. Strict top-level folder/file whitelist (prevents random folders and report sprawl)
if (fs.existsSync(repoRoot)) {
  for (const entry of fs.readdirSync(repoRoot)) {
    if (!ALLOWED_ROOT.has(entry.toLowerCase())) {
      errors.push(
        `UNAPPROVED TOP-LEVEL ITEM: "${entry}" is not allowed in this project root. Delete or move it out of the project folder. Only agreed project files/folders are permitted.`
      );
    }
  }
}

// 1b. Strict src/ subfolder whitelist (prevents random src/v2, src/new-app, etc.)
const srcDir = path.join(repoRoot, "src");
if (fs.existsSync(srcDir)) {
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isDirectory() && !ALLOWED_SRC_DIRS.has(entry.name.toLowerCase())) {
      errors.push(
        `UNAPPROVED SRC SUBFOLDER: "src/${entry.name}" is not allowed. Use only: ${Array.from(ALLOWED_SRC_DIRS).join(", ")}.`
      );
    }
  }
}

// 2. File-level hygiene on tracked + untracked (non-ignored) files
const tracked = git(["ls-files"]).split(/\r?\n/).filter(Boolean);
const untracked = git(["ls-files", "--others", "--exclude-standard"]).split(/\r?\n/).filter(Boolean);
const allFiles = Array.from(new Set([...tracked, ...untracked]));

for (const file of allFiles) {
  const base = path.basename(file);
  const isRoot = !file.includes("/");
  const isAllowedDocs = file.startsWith("docs/") && ALLOWED_DOCS_FILES.has(base);
  if (file.toLowerCase().endsWith(".md") && !(isRoot && ALLOWED_MD.has(base))) {
    if (!isAllowedDocs) {
      errors.push(`UNAPPROVED MARKDOWN/REPORT FILE: "${file}". Extra docs, summaries, notes and reports are not allowed. Put updates only in PROJECT-STATUS.md.`);
    }
  }
  if (/\.(bak|orig|old|rej|tmp)$/i.test(base) || /[-_]copy\.[^.]+$/i.test(base)) {
    errors.push(`BACKUP/SCRATCH FILE BLOCKED: "${file}". Do not keep backup or copy files inside the project.`);
  }
}

// 3. Secrets scan on staged added lines
const stagedDiff = git(["diff", "--cached", "--no-color", "--unified=0"], true);
const secretPatterns = [
  { name: "GitHub token", re: /\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/ },
  { name: "OpenAI-style API key", re: /\bsk-[A-Za-z0-9_-]{24,}/ },
  { name: "AWS access key", re: /\bAKIA[A-Z0-9]{16}\b/ },
  { name: "Google-style API key", re: /\bAIza[A-Za-z0-9_-]{20,}\b/ },
  { name: "Private key block", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    name: "generic API key/secret/password",
    re: /\b(?:api[_-]?key|secret(?:_key)?|password|passwd|access[_-]?token|auth[_-]?token)\b\s*[:=]\s*["'][^"'$]{12,}["']/i,
  },
  { name: "Aadhaar number", re: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/ },
  { name: "PAN number", re: /\b[A-Z]{5}\d{4}[A-Z]\b/ },
];
let currentFile = "(unknown)";
for (const line of stagedDiff.split(/\r?\n/)) {
  if (line.startsWith("+++ b/")) {
    currentFile = line.slice(6);
  } else if (line.startsWith("+") && !line.startsWith("+++")) {
    const isExample = currentFile === ".env.example" || currentFile.endsWith("/.env.example");
    const isPlaceholder = /(?:replace[_-]?me|change[_-]?me|example|placeholder|redacted)/i.test(line);
    for (const pat of secretPatterns) {
      if (pat.re.test(line) && !(isExample && isPlaceholder)) {
        errors.push(`SECRET BLOCKED: Possible ${pat.name} in staged changes of "${currentFile}". Never commit tokens, keys or passwords to this public repo.`);
      }
    }
    const storageCall = line.match(/localStorage\.(getItem|setItem|removeItem)\s*\(\s*([^,\)]*)/);
    if (storageCall) {
      const keyExpression = storageCall[2].trim();
      const literalKey = keyExpression.match(/^["'`]([^"'`]*)["'`]$/);
      if (!literalKey || !literalKey[1].startsWith("rfp_")) {
        errors.push(`LOCAL STORAGE KEY BLOCKED: "${currentFile}" must use an rfp_-prefixed literal key.`);
      }
    }
  }
}

// 4. PROJECT-STATUS.md must be updated together with any src/ code change (per commit)
if (!allMode) {
  const stagedFiles = git(["diff", "--cached", "--name-only", "--diff-filter=ACMR"], true).split(/\r?\n/).filter(Boolean);
  const touchesSrc = stagedFiles.some((f) => f.startsWith("src/"));
  if (touchesSrc && !stagedFiles.includes("PROJECT-STATUS.md")) {
    errors.push('STATUS FILE MISSING: You staged changes in src/ but did not stage PROJECT-STATUS.md. Update PROJECT-STATUS.md and run "git add PROJECT-STATUS.md" before committing.');
  }
}

if (errors.length > 0) {
  console.error("\n=== RetailFin Pro Rule Gate BLOCKED this action ===");
  for (const e of errors) console.error(" - " + e);
  console.error("===============================================\n");
  process.exit(1);
}

console.log("[RetailFin Pro] Rule check PASSED.");
