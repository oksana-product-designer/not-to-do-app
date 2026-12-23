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

## 2026-12-20: Auth flow (A1 Sign up, A2 Log in and out, A3 Reset password)

- Sign up keeps the Terms checkbox (Oks, 2026-12-20). "Terms of Service" and "Privacy Policy" are underlined as in Paper but are not links until those pages exist; the box is required.
- No "Remember me" on log in: PRD A2 says sessions always last until logout. Proposed, pending Oks's OK.
- Turnstile is left for the Resend step before launch. Until then the test mailer only reaches Supabase team members, so bots can't use up the email quota. Proposed, pending Oks's OK.
- Sign up, Sign in, Forgot Password and the reset Check Your Email screen follow the Paper auth artboards Oks pasted (2026-12-20): 410px card (`--size-auth-card-width`, new), title plus subtitle, Paper's labels, placeholders and copy. Exclamation marks dropped and apostrophes curled, per the copy rules.
- The screens say "Sign in", Paper's word (Oks chose it 2026-12-20). PRD A2, the IA and design.md updated; the URL stays `/login`, and the landing page's "Log in" button is the landing repo's to rename. "Log out" stays.
- Not in Paper, built from the same card and marked proposed: verification Check Your Email, Email Verified, Set a New Password, This Link Has Expired.
- Email links use Supabase's default (implicit) flow, so a verification link opened on another device or browser still works.
- Signing up with an email that is already verified shows "This email already has an account". An unverified existing email gets a new verification link instead, which Supabase decides; the screen reads the same as a new sign up.
- Log out sits on the placeholder home page until the header's avatar menu exists.
- Browser tests run the app against the local Supabase and read emails from its local inbox (Mailpit).
- Text field: 16px sides and muted-gray icons, placeholder and password eye, as in the Paper auth artboards (Oks, 2026-12-20). Muted gray is #6B7280, 4.83:1 on white, so placeholders still pass AA.
- Vercel environment variables (2026-12-20): `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` must cover Preview as well as Production, or pull request previews can't start. Both point at not-to-do-dev for now, as Config (public) values; Production switches to not-to-do-prod when it exists. If a build lacks either, the app names the missing one on screen. Paste keys rather than retyping them: a retyped key with a digit 1 for a small letter l is rejected by Supabase, and sign up shows only the generic error. The Preview value lives on the entry shared by Development and Preview (Settings, Environments, Development), separate from the Production entry.
- Auth background (2026-12-21): Oks's sky and hills still (2400x1600 JPEG, 143 KB) replaces the 1200x1500 landing crop, which looked blurry and washed out when stretched across wide screens. Same CSS: cover, anchored to the bottom. Converted from Display P3 to sRGB; dropping the P3 profile without converting washed the colors out.
