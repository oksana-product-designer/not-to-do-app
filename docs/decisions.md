# Decisions

Log of decisions for the Not To Do web app, newest first. Each entry: date, decision, reason.

## 2026-12-08: Repo setup

- Scaffolded with Vite's React + TypeScript template: React 19, Vite 8, TypeScript 7 in strict mode, plus `noUncheckedIndexedAccess`. Reason: architecture.md section 2.
- Lint is oxlint, the template's default, with warnings treated as errors. Reason: fast, no plugin setup, covers React hooks rules.
- Unit tests: Vitest + Testing Library in jsdom. Browser tests: Playwright, Chromium only for now. Reason: architecture.md section 2.
- CI on every pull request: typecheck, lint, unit tests, Playwright, build. Local Supabase joins in the database step.
- Docs copied into `docs/` from the project files (PRD, design, architecture, IA). The project files stay the drafting copy until Oks says otherwise.
- Not set up yet, on purpose: Supabase, Vercel, tokens.css, dnd-kit. Each has its own setup step.
