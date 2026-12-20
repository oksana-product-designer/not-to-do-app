# Decisions

Log of decisions for the Not To Do web app, newest first. Each entry: date, decision, reason.

## 2026-12-20: Domain split on is-a.dev

- Landing page and email sender on the root is-a.dev subdomain (for example `notodo.is-a.dev`), the app on a nested one (for example `app.notodo.is-a.dev`). Reason: is-a.dev's terms bar root subdomains behind a login page, and Oks prefers the free option for a non-commercial project.
- Oks files the is-a.dev pull requests by hand, because is-a.dev closes requests written by AI. Order: landing page live on Vercel, root and `_vercel` records, then Resend's email records, then the app's nested name.
- Fallback if is-a.dev refuses: buy a domain.

## 2026-12-09: Tokens and base components

- `src/styles/tokens.css` holds every value from design.md, phone first with tablet and desktop overrides. Text styles are `.type-*` classes in `base.css`; each sets its default color role.
- Added from Paper's approved choices (design.md updated): danger overlays 8% and 16%, link hover underline 2px, callout fill yellow at 20%, field height 44px, checkbox 20px.
- Component tokens (`--button-*`, `--field-*`, `--checkbox-*`, `--callout-bg`, `--dialog-*`) point at roles, so components never read primitives.
- Proposed, until Oks designs them: field hover border in primary text color, disabled field on the neutral fill, placeholder in secondary text (the subtle gray fails AA), callout padding 16px, auth card padding 24px on phones.
- Fonts from Google Fonts (Imbue 600, Spline Sans 400/500/600, `display=swap`) with fallbacks sized from the font files, so text does not jump on load.
- Auth background: the landing page's sky-and-hills still as a placeholder until the app's own photo exists.
- `/_components` and `/_components/auth` are design check pages, not linked and not in the IA, marked noindex. Remove them when they stop being useful.
- Icons are inline SVG in `src/components/Icon`, drawn on a 24px grid with a 1.5px stroke. No icon library.

## 2026-12-08: Database and auth (s2)

- All six tables from architecture.md section 4 in one migration, each with row level security: a user reads and writes only their own rows. Reason: architecture.md section 5.
- `not_to_dos` points at a project of the same user only (composite foreign key), and its Instead activity must be a preset or the same user's own (trigger). Sessions and adjustments point at a not-to-do of the same user. Reason: RLS alone would let someone attach another user's id they somehow learned.
- The 30 presets live in a migration, so dev, prod and local all get them. Emojis are proposed copy and need Oks's OK.
- The browser uses Supabase's publishable key (`sb_publishable_...`), the newer name for the anon key. Same rights, limited by RLS.
- Migrations reach dev through the "Apply database to dev" GitHub Action, with the access token and database password stored as repo secrets by Oks. The same Action sets the hosted auth settings (confirm email, 8 character passwords, 1 hour links, allowed redirect addresses), so they are written down in the repo. The Supabase GitHub integration on the app repo stays on; after merge it finds nothing new.
- Email: Supabase's built-in test mailer until Resend and the is-a.dev domain are set up. It sends only to members of the Supabase team, a few an hour.
- Not in this step, on purpose: timer, stats, onboarding and admin functions, the avatars bucket. Each comes with its own story.

## 2026-12-08: Repo setup

- Scaffolded with Vite's React + TypeScript template: React 19, Vite 8, TypeScript 7 in strict mode, plus `noUncheckedIndexedAccess`. Reason: architecture.md section 2.
- Lint is oxlint, the template's default, with warnings treated as errors. Reason: fast, no plugin setup, covers React hooks rules.
- Unit tests: Vitest + Testing Library in jsdom. Browser tests: Playwright, Chromium only for now. Reason: architecture.md section 2.
- CI on every pull request: typecheck, lint, unit tests, Playwright, build. Local Supabase joins in the database step.
- Docs copied into `docs/` from the project files (PRD, design, architecture, IA). The project files stay the drafting copy until Oks says otherwise.
- `vercel.json` sends every URL to `index.html`, so deep links and refreshes open the app instead of a Vercel 404 (architecture.md section 10).
- Not set up yet, on purpose: Supabase, tokens.css, dnd-kit. Each has its own setup step.
