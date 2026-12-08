# Not To Do: web app

The app that tracks the work people avoid. A user adds a not-to-do, picks what they do instead, starts a timer and watches the avoided time add up. The landing page (repo `not-to-do`) sells the joke; this app delivers it. Portfolio and learning project with real users and real data.

## About me

- I'm a product designer, not a developer. I'm learning to read code.
- Keep every answer short and easy to scan. I'll ask if I don't understand something.
- After each change: 2 to 3 plain sentences. Which file, what it does, why.
- If I ask for something that hurts privacy, accessibility, performance or maintainability, say so before building it.
- When two docs disagree, or a doc is silent, stop and ask. Don't guess.

## Read first

Before any task, read the docs it touches. They live in `docs/`:

| Doc | Holds |
|---|---|
| `docs/PRD.md` | Features as user stories with ids (A1, T1, N3...) and acceptance criteria |
| `docs/design.md` | Tokens, text styles, components |
| `docs/architecture.md` | Stack, data model, privacy rules, flows, environments, deploy order |
| `docs/ia.html` | Screens, navigation, URL map |
| `docs/decisions.md` | Log of decisions with date and reason |

The PRD story is the contract. Build its acceptance criteria, nothing more. Out of scope items (PRD section 5) stay out, even when a design shows them.

## Stack

Full reasons in `architecture.md` section 2.

- React 19 + Vite + TypeScript (strict). React Router. TanStack Query for server data.
- Plain CSS: `src/styles/tokens.css` + CSS Modules. No Tailwind, no UI kit.
- dnd-kit for the board. Zod for form and data rules.
- Supabase, EU region: Postgres with row level security (RLS), Auth, Storage, Edge Functions, cron.
- Resend for email, Cloudflare Turnstile for bot checks, Umami for analytics.
- Vitest + Testing Library + Playwright, against a local Supabase. oxlint for lint.
- Hosting: Vercel. `main` deploys to production; every pull request gets a preview link.
- Ask before adding any library not on this list. Say what it does and why the current stack isn't enough.

## Commands

Set up 2026-12-08. Update this list if a name changes.

```
npm install                 first time
npm run dev                 local app at http://localhost:5173
npm run typecheck           TypeScript check (tsc -b)
npm run lint                lint (oxlint, warnings fail)
npm test                    Vitest: logic tests, plus privacy tests once the database exists
npm run test:watch          Vitest, re-running on save
npm run test:e2e            Playwright (starts the dev server itself)
npm run build               production build into dist/
npm run preview             serve dist/ locally
```

Database (set up 2026-12-08):

```
npx supabase start          local Supabase (Docker), for tests
npx supabase db reset       rebuild local database from migrations + seed
npx supabase migration new <name>   new migration file
npx supabase gen types typescript > src/lib/database.types.ts   after every migration (CI checks it)
gh workflow run db-dev.yml  apply migrations and auth settings to not-to-do-dev (also runs by itself on pull requests that change supabase/migrations/)
```

`npm run dev` talks to the `not-to-do-dev` project through `.env.local` (copy `.env.example`). `npm test` needs local Supabase running: the privacy tests in `tests/privacy/` refuse any address that isn't local.

Playwright browsers: run `npx playwright install chromium` once. In a cloud session with Chromium already installed, set `PW_CHROMIUM_PATH` to its path instead.

CI (`.github/workflows/ci.yml`) runs typecheck, lint, `npm test`, `test:e2e` and `build` on every pull request.

## Structure

Full map in `architecture.md` section 7.

```
src/routes/        one folder per screen from the IA URL map
src/components/    shared pieces from design.md section 6
src/features/      logic per domain: timer, notToDos, projects, activities, stats
src/lib/           supabase.ts (the one client), time.ts (durations, weeks, clock offset)
src/styles/        tokens.css, base.css
supabase/          migrations/, functions/, seed.sql
tests/             privacy/, e2e/ (unit tests sit next to their code as *.test.ts)
docs/              the doc set, decisions.md, runbooks/, screenshots/
```

## How a task runs

1. One PRD story per task, named by its id: "T1 Start timer". Bug fixes and small UI fixes are their own task.
2. Plan first, and wait for my OK, when the story touches the database, login or accounts, or more than one screen. Small UI fixes go straight ahead.
3. A plan is short: what changes, which files, what I'll see, open questions. No code in the plan.
4. Work on a branch `story/{id}-{short-name}`, for example `story/t1-start-timer`. Never push to `main`.
5. Commit after each working step with a short message.
6. Open a pull request (format below). I open the preview, click through and merge it myself.
7. Never merge, never deploy, never change production without my OK.

## Database and production

The rules in `architecture.md` sections 4, 5 and 10 apply. The ones that matter most:

- Every change goes through a migration file in `supabase/migrations/`. Never edit tables by hand in a Supabase dashboard.
- Migrations only add (new tables, columns with defaults, functions). Removing or renaming takes two pull requests: stop using it first, remove it later.
- Apply a migration to dev yourself. Before applying one to prod, ask me in plain words, for example: "This adds a column `estimate_minutes` to `not_to_dos`. Nothing is removed." Then wait. Every time.
- Order: migration on prod, then I merge, then Vercel deploys.
- RLS on every table. A user reads and writes only their own rows.
- The service role key lives only in Edge Function secrets. Never in app code, never in the repo, never in a log.
- `.env.local` stays out of git.
- No user id, email or not-to-do text in analytics events or logs.

## Design source

- Paper (file "Nimble honey") is the source for screens designed there. Not every screen will be.
- Once I approve a screen or component in a merged pull request, that code becomes its source. Later changes start from the code.
- `design.md` and `tokens.css` hold the values. Build from them.
- Read Paper only when I paste an artboard link. It opens only on my computer, so it works only when you run there.
- Never invent a color, size, radius, shadow or font. If a value is missing, or code and Paper disagree, stop and ask.
- A new value goes into `design.md` first, with my OK, then into `tokens.css`. Log it in `docs/decisions.md`.
- Components read semantic roles and component tokens, never primitives. No raw hex outside `tokens.css`.
- A screen nobody designed yet: build it from existing components and tokens, mark it "proposed" in the pull request, and show me screenshots.

## Code rules

- TypeScript strict. No `any`, no `@ts-ignore` without a comment saying why.
- One Supabase client (`src/lib/supabase.ts`). Server data through TanStack Query only.
- One Zod schema per form, shared by the form and the save.
- Time: store UTC, show the browser's time zone. All duration and week math lives in `src/lib/time.ts`.
- Timer: compute "server now minus `started_at`" on every tick, using the clock offset. Never count ticks. Details in `architecture.md` 6.3.
- Tracked time is computed, never stored.
- Real `<button>` and `<a>` elements. Visible focus. Every action works by keyboard, including the board (card menu as the drag alternative).
- Respect `prefers-reduced-motion`.
- Screen readers hear timer start and stop, not every second.
- Don't delete files outside `docs/screenshots/` without asking.

## Done means

A story is done when all of these hold:

- `typecheck`, `lint`, tests and `build` pass locally and in CI.
- The story adds at least one test for its acceptance criteria.
- A new table or function gets a privacy test: user A can't read, change or delete user B's rows.
- Playwright screenshots at 1440x900 and 375x667, saved to `docs/screenshots/{story-id}/` (overwritten each check) and linked in the pull request. Look at them and compare with the design before saying done.
- WCAG 2.1 AA contrast, keyboard path checked.
- The PRD's acceptance criteria are each ticked in the pull request.

Re-run only what failed while fixing it. Run the full suite again before saying done.

## Pull request format

Short and easy to scan. Same sections every time:

```
## Story
T1 Start timer (link to PRD section)

## What changed
2 to 3 plain sentences.

## What to check in the preview
1. Log in as test user.
2. Open Dashboard, press "Start avoiding" on any card.
3. Expect: the button turns red and counts seconds.

## Acceptance criteria
- [x] each criterion from the PRD

## Database
None / "Adds column X to table Y, nothing removed. Applied to dev; prod waits for your OK."

## Screenshots
links

## Not checked
anything left out, and why
```

## Copy rules

- Copy comes from the PRD and the designs. New copy: propose it in the pull request, mark it "copy, needs OK".
- Voice: deadpan and supportive. Procrastination is a serious metric. No guilt.
- No exclamation marks. No em or en dashes. Curly apostrophes and quotes.
- The main action always reads "Start avoiding".
- Errors say plainly what went wrong and what to do next, in the same voice.

## Ask first, every time

- Adding a library.
- Applying a migration to production.
- Merging, deploying, or pushing to `main`.
- Deleting files outside `docs/screenshots/`.
- Any new color, size or component not in `design.md`.
- Any change to a PRD story's scope.
- Anything that sends email to real people or touches real users' data.

## Keeping this file current

When we decide something that changes how you work, update this file in the same pull request and log it in `docs/decisions.md`.
