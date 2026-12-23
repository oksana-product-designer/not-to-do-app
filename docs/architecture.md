# architecture.md: Not To Do web app (MVP)

Status: draft 3, 2026-12-07. All section 13 decisions made. Draft 2 applied a review: admin role lock, delete cascade, deploy order, CAPTCHA, isolated CI database, timer clock offset, adjustment dates, function rules, private avatars, GDPR processors. Vercel, TypeScript and the is-a.dev sending domain confirmed.
Owner: Oks
Readers: Oks, Claude Code
Related: `PRD.md` (what to build), `design.md` (how it looks), IA draft 4 (`ia/index.html`), `agent.md` (later: how Claude Code works in the repo)

This doc says what the app is built with, where each part runs, how data is stored and protected, and how code gets from the repo to users. Section 13 lists decisions made and still open; anything marked "proposed" waits on an open one. Free tier figures were checked on 2026-12-06 and change often; recheck before launch.

## 1. Summary

A single-page web app (React) talks straight to Supabase, which gives us the database, sign-up and login, file storage for avatars and a few server functions. Vercel hosts the app. Resend sends the account emails. Umami counts product events without cookies. Everything runs on free plans.

```
Browser (React app, served by Vercel)
   │  supabase-js, over HTTPS
   ▼
Supabase, EU region
   ├─ Auth         sign up, verify, log in, reset, sessions, CAPTCHA check
   ├─ Postgres     all app data, row level security, SQL functions, cron
   ├─ Storage      avatars (private bucket)
   └─ Edge Functions   delete account, admin actions
        │
        └─ Resend (SMTP, EU region)   verification and reset emails
Umami Cloud, EU   cookieless events from the browser
Cloudflare Turnstile   bot check on auth forms
```

Why this shape: the app has no public pages that need search engines, so a plain single-page app is the simplest thing that works. Supabase replaces a hand-written backend: Claude Code writes SQL and small functions instead of a whole server, and Postgres rules keep each user's data private.

## 2. Stack

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript (decided 2026-12-06) | Types catch the mistakes AI-written code makes before they reach the browser. The landing page skips it; the app has data and rules, so it pays off here. |
| UI | React 19 + Vite | The most common pairing, so AI help and examples are the best. Vite matches the landing repo. |
| Routing | React Router | Maps the IA's URL list (section 7) to screens. |
| Server data | TanStack Query | Caches data, refetches when the tab regains focus, keeps screens in sync after a change. |
| Styling | Plain CSS: `tokens.css` + CSS Modules | `design.md` is written as CSS custom properties. No Tailwind, same as the landing page. |
| Drag and drop | dnd-kit | Board columns with built-in keyboard support and screen reader announcements (PRD N3, WCAG). |
| Validation | Zod | One schema per form gives the same rules in the form and before saving. |
| Backend | Supabase (Postgres, Auth, Storage, Edge Functions, cron) | See section 3. |
| Email | Resend as Supabase's SMTP, EU region | Supabase's own mailer is for testing only, with a very low hourly limit. Sends from the is-a.dev subdomain (section 13). |
| Bot check | Cloudflare Turnstile | Free, no puzzles for most people, built into Supabase Auth. |
| Hosting | Vercel Hobby (decided 2026-12-06) | Free, deploys on every push, a preview link for every pull request. |
| Analytics | Umami Cloud Hobby, EU region | Cookieless, custom events on the free plan (Vercel's custom events need a paid plan). |
| Tests | Vitest, Playwright, Supabase CLI | Run against a throwaway local Supabase in CI (section 9). |

Ask before adding any library not on this list. Each one is code we have to keep updated.

## 3. Backend: why Supabase

Candidates considered: Supabase, Firebase, Neon + a custom API on Vercel, PocketBase.

Supabase wins on four points:
1. Auth covers the whole PRD account list: email and password, verification, reset links that expire and work once, sessions that survive a restart, signing out other sessions, CAPTCHA.
2. Postgres row level security (RLS) enforces "one user never sees another user's data" inside the database, so a bug in the app cannot leak data (PRD section 9).
3. Real SQL makes the weekly stats, the 12 hour auto stop and the admin metrics short queries.
4. EU region (Frankfurt) on the free plan, good for GDPR.

Firebase uses a document database that makes the week sums and project totals awkward, and its data rules are harder to test. Neon + custom API means writing and hosting our own auth and server. PocketBase needs a server we would run ourselves.

Free plan limits that matter (supabase.com/pricing, 2026-12-06): 500 MB database, 50,000 monthly active users, 1 GB file storage, 5 GB egress, 500,000 Edge Function calls, 2 active projects. Free projects pause after one week without activity (R1). Leaked password protection (the HaveIBeenPwned check) needs the Pro plan, so the MVP relies on the 8 character minimum.

## 4. Data model

All tables live in the `public` schema. Every row that belongs to a user carries `user_id`, which references `auth.users` with `on delete cascade`, so deleting a user deletes all their data in one step (PRD A4). Times are stored in UTC (`timestamptz`) and shown in the browser's time zone.

**profiles**: one row per user.
- `id` (= auth user id), `name` (1 to 60), `avatar_path`, `role` (`user` or `admin`), `created_at`, `last_active_at`, `onboarded_at`.
- Users may update only `name` and `avatar_path`. The database grants update on those two columns and nothing else, so a user can't make themselves admin from the browser. The other columns change only through the functions and triggers below.

**projects**
- `id`, `user_id`, `name` (unique per user, case insensitive), `archived_at`, `created_at`.

**activities**: Instead activities.
- `id`, `user_id` (empty for the 30 presets), `name` (1 to 40), `emoji`, `created_at`.
- Presets are seeded from the landing repo's `src/data/ways-out.js` and are read only.
- Name uniqueness across presets and the user's own list is checked by a database trigger.

**not_to_dos**
- `id`, `user_id`, `project_id` (empty = No project), `activity_id` (required), `title` (1 to 120), `when_at` (optional), `estimate_minutes` (optional), `status` (`planning`, `active`, `avoided`), `archived_at`, `archived_with_project` (true when archived by P3, so restoring the project restores it), `created_at`, `updated_at`.
- Cards in a board column sort by `created_at`, newest first. The PRD asks for moving cards between columns, not reordering inside one, so there is no position field. If manual order comes later, it uses string keys that sort between neighbours, so a drag writes one row.
- `activity_id` references `activities` with `on delete no action`. That blocks deleting an activity in use (PRD I3), but the check runs at the end of the statement, so deleting a whole account, which removes activities and not-to-dos together, still works.

**sessions**: tracking sessions.
- `id`, `user_id`, `not_to_do_id`, `started_at`, `ended_at` (empty while running), `auto_stopped`, `auto_stop_seen` (true once the user has seen the T6 notice).
- A unique index on `user_id` where `ended_at` is empty allows at most one running session per user. The database refuses a second one even if two tabs click at once.

**time_adjustments**: manual corrections (PRD T5).
- `id`, `user_id`, `not_to_do_id`, `minutes` (positive or negative), `effective_on` (the date the correction counts on: today in the user's time zone, per T5), `created_at`.

Tracked time of a not-to-do = sum of finished session lengths + running session so far + sum of adjustments. It is computed, never stored, so it can't drift out of step. The edit form refuses a total below 0 (T5).

Deleting a project sets `project_id` to empty on its not-to-dos (`on delete set null`), matching PRD section 6. Deleting an activity in use goes through one SQL function that moves its not-to-dos to the replacement and deletes it in one transaction.

`last_active_at` is written by triggers on `not_to_dos`, `sessions` and `time_adjustments`, at most once an hour per user to keep writes low. The browser never writes it.

## 5. Privacy and access rules

- RLS is on for every table. The rule on each: a user reads and writes only rows where `user_id` is their own id, and on `profiles` only the two columns in section 4. Presets in `activities` are readable by everyone signed in and writable by no one.
- The browser only has the public "anon" key. It can do nothing that RLS doesn't allow.
- The "service role" key, which bypasses RLS, lives only in Edge Function secrets. Never in the app code, never in the repo.
- SQL functions:
  - Functions users call (`running_timer`, `start_timer`, `stop_timer`, `replace_activity`, the stats) run with the caller's rights (`security invoker`), so RLS still applies inside them.
  - Only the admin functions and the cron job run with owner rights (`security definer`). Each one checks the caller's role first, sets an empty `search_path`, and is callable only by signed-in users (cron: by no one).
- Admin: the `role` column is changed by hand in the Supabase dashboard, for Oks only. Admin screens call the functions above, which return only the AD2 and AD3 fields: name, email, dates, count of not-to-dos. No titles or activities (PRD AD4).
- Privacy tests (PRD section 9), on every pull request:
  - User A can't read, change or delete any of user B's rows in any table, or B's avatar.
  - A user can't change their own `role`, `onboarded_at` or `last_active_at`.
  - A normal user gets nothing from the admin functions.
  - Deleting an account with custom activities in use succeeds and leaves no rows behind.

## 6. Key flows

### 6.1 Sign up and verify (A1)
Supabase Auth with "Confirm email" on and minimum password length 8. Turnstile runs on sign up, log in and forgot password, so a bot can't burn the daily email quota and block verification for real people. Supabase's email rate limit is set below the Resend daily cap. The verification link comes back to `/verify`. A database trigger on new auth users creates the `profiles` row. Supabase already answers sign-up the same way for new and existing emails, which covers "don't reveal whether the account exists".

### 6.2 Reset password (A3) and change password (S3)
Supabase sends the link through Resend; we set its expiry to 1 hour. After a password change the app calls sign out with scope "others", which ends the other sessions.

### 6.3 Timer (T1 to T6)
- Start: the app calls `start_timer(not_to_do_id)`. In one transaction it ends the user's running session (if any), starts a new one, and moves the not-to-do from Planning to Active. Stop calls `stop_timer(not_to_do_id)`: with the id, a stale tab can't stop a timer started since on another device. A session saves 12 hours at most.
- On load and on focus the app calls `running_timer()`, which returns the running session, if any.
- Clock offset: `start_timer` and `running_timer` also return the server's current time. The app stores the difference from the browser clock and uses it for the display, so a laptop clock that runs fast or slow doesn't add or remove seconds, and the time is never negative.
- Display: the app computes `server now minus started_at` and redraws every second. Each tick reads the clock again instead of counting ticks, so the time never drifts, and a sleeping laptop shows the right time on wake.
- Tab closed: nothing runs in the browser. The start time sits in the database, so on return the app reads it and shows the correct time (T4).
- Other devices: the app refetches the running session when the tab regains focus. Supabase Realtime can push changes instantly; add it only if the refetch feels slow (decided 2026-12-06).
- Auto stop (T6): a Supabase cron job runs every 5 minutes and ends any session older than 12 hours, with `ended_at = started_at + 12 hours` and `auto_stopped = true`. The display also caps at 12 hours so the gap never shows. On the next visit the app finds an auto-stopped session with `auto_stop_seen` false and shows the notice.

### 6.4 Weekly stats (D2, D3)
- One SQL function takes the browser's time zone name (for example `Europe/Kyiv`) and returns this week's total, last week's total and the top 3 activities.
- Weeks run Monday to Sunday (PRD D3).
- Sessions that cross midnight or a week boundary are split so each minute counts in the right week. Adjustments count in the week of their `effective_on` date.
- Archived not-to-dos count; deleted ones don't (they and their sessions are gone).
- A week total never shows below 0, even when a large negative correction lands in a quiet week (decided 2026-12-07).
- Known MVP behaviour: the time zone comes from the browser on each request, so after travel, past weeks are regrouped in the new zone. Fine for the MVP; storing a home time zone in the profile fixes it later.

### 6.5 Onboarding (O1)
On the first dashboard load, if `profiles.onboarded_at` is empty, a SQL function creates the sample not-to-do and sets `onboarded_at`. Running it twice does nothing, so a double load can't make two samples.

### 6.6 Avatar (S2)
- The browser crops the image to a square and resizes it to 256 px WebP before upload.
- Storage bucket `avatars` is private. The app shows avatars through signed links that expire after an hour.
- Path `{user_id}/{random id}.webp`: a new name on every upload, so no browser or CDN shows a stale copy. The old file is deleted after the new one saves.
- Bucket settings allow only JPG, PNG and WebP up to 2 MB, so a hand-made upload can't slip in SVG or anything else. Storage rules let a user read and write only their own folder.

### 6.7 Delete account (A4, S4, AD4)
An Edge Function checks the current password, deletes the auth user (the cascade removes every row), then deletes the avatar folder. If the file step fails, the account is already gone and the leftover file is logged; a weekly cleanup removes files whose folder has no user. Admin delete and disable use a second Edge Function that checks the caller's admin role; disable uses Supabase's ban on the auth user.

### 6.8 Data export (GDPR, by email in the MVP)
Manual for now, in `docs/runbooks/data-export.md` in the app repo:
1. Accept a request only from the email address on the account. A request from any other address gets a reply asking the person to write from the account's address.
2. Run the saved SQL query in the Supabase dashboard that returns that user's data as JSON.
3. Send the file only to the account's address. Reply within 30 days (GDPR).

### 6.9 Analytics
Umami script in `index.html`, EU region. Four events from PRD section 9: `sign_up`, `verify`, `create_not_to_do`, `start_timer`. No user id or email in any event. The admin metrics (registered users, WAU) come from our own database, not Umami: WAU = users whose `last_active_at` falls in the last 7 days.

### 6.10 Processors and the privacy policy
Every service that touches personal data goes in the privacy policy's processor list, each with its data processing agreement (DPA). Checked 2026-12-06:

| Processor | Data | Region | DPA on the free plan |
|---|---|---|---|
| Supabase | Account, all app data, avatars | EU (Frankfurt) | Yes. Part of the terms, no signature; includes the EU standard contractual clauses (SCCs). |
| Resend | Email address, email content | EU (Ireland, `eu-west-1`) | Yes. Part of the terms; SCCs included, EU-US Data Privacy Framework certified. |
| Cloudflare Turnstile | IP, browser signals for the bot check | Global | Yes. The self-serve agreement includes the DPA when EU personal data is processed. |
| Umami Cloud | Page views and events, no personal ids | EU | Yes. Applies automatically on sign-up. |
| Vercel | IP addresses in request logs | US, global CDN | No. Vercel's DPA covers Pro and Enterprise only. Gap accepted by Oks 2026-12-07 (section 13). |

Not lawyer-checked. Before launch, save a copy of each DPA with the date and list the processors in the privacy policy.

## 7. Front end structure

```
not-to-do-app/
  index.html
  src/
    main.tsx              entry: router, query client, auth listener
    routes/               one folder per screen from the IA URL map
      dashboard/  board/  projects/  archive/  log/  settings/  admin/  auth/
    components/           shared pieces from design.md section 6 (Button, TimerButton, Card, SidePanel...)
    features/             logic per domain: timer/, notToDos/, projects/, activities/, stats/
    lib/
      supabase.ts         one client for the whole app
      time.ts             durations, week boundaries, clock offset, formatting "1h 32m"
    styles/
      tokens.css          from design.md, the only place for colors and scales
      base.css            reset, type styles, focus ring
  supabase/
    migrations/           SQL files: tables, RLS, functions, cron, seeds. The database's history.
    functions/            Edge Functions: delete-account, admin-users
    seed.sql              30 preset activities
  tests/
    privacy/              user A vs user B checks (section 5)
    e2e/                  Playwright: sign up, create, start, stop, board drag
  docs/runbooks/          data export, wake a paused project, rotate keys, restore a backup
```

The not-to-do side panel is a route (`/not-to-dos/:id`) drawn over the current page, so a refresh or a shared link opens the same place (IA URL map). The admin area loads as a separate chunk so normal users never download it.

## 8. Accessibility and performance in the architecture

- Board: dnd-kit's keyboard sensor plus the card menu for status changes (N3). Drag is never the only way.
- Timer: the visible time ticks every second, but screen readers hear only start and stop, through a polite live region.
- Motion: one `prefers-reduced-motion` check in CSS tokens; JS motion reads the same media query.
- Performance: code split per route, fonts with `display=swap` and preconnect (as on the landing page), images in WebP. Target LCP under 2.5 s on a mid-range phone (PRD section 9). Lighthouse runs in CI on the dashboard.

## 9. Environments and secrets

| Environment | App | Database | Used for |
|---|---|---|---|
| CI | GitHub Actions | Local Supabase started inside the job, thrown away after | Privacy tests, Playwright. Emails go to the local mail catcher, never to Resend. |
| Local | `npm run dev` on Oks's computer | `not-to-do-dev` project | Building and trying things |
| Preview | Vercel preview link per pull request | `not-to-do-dev` project | Reviewing a change before merge |
| Production | Vercel, from `main` | `not-to-do-prod` project | Real users |

Tests never touch the dev or prod projects, so they can't collide with manual testing, can't fail because dev paused, and never create real users or spend the email quota. The local Supabase in CI needs Docker, which GitHub's runners already have; Oks's computer doesn't need it.

Rules for the shared dev project: one open pull request with a migration at a time. Supabase's allowed redirect list includes a wildcard for Vercel preview addresses, so verification and reset links from a preview land back on that preview.

Secrets:
- In the app (`VITE_` variables, public by design): Supabase URL and anon key, Umami site id, Turnstile site key.
- In Supabase only: service role key, Resend SMTP key, Turnstile secret.
- `.env.local` is in `.gitignore`. Vercel holds the production values.

## 10. Repo, CI and deploy

- New GitHub repo `not-to-do-app`, separate from the landing page.
- Branches: work on a branch, open a pull request, merge to `main`.
- GitHub Actions on every pull request: type check, lint, start local Supabase with all migrations, Vitest (logic and privacy tests), Playwright, build.
- Vercel deploys `main` to production and every pull request to a preview link. Vercel needs one rewrite so every URL serves `index.html` (single-page app).
- Database changes and deploy order. Vercel ships `main` as soon as it merges, so the database must be ready first:
  1. Claude Code writes a migration in `supabase/migrations/` and applies it to dev.
  2. Migrations only add: new tables, new columns with defaults, new functions. The app running in prod keeps working with them.
  3. Before merging, Claude Code applies the migration to prod, with Oks's OK.
  4. Then the pull request merges and Vercel deploys.
  5. Removing or renaming something takes two pull requests: first stop using it, later remove it.
- Never edit tables by hand in the prod dashboard, or prod and the repo drift apart.
- Keep-alive: a weekly GitHub Action pings both Supabase projects so neither pauses (R1).
- Backups (decided 2026-12-06): a weekly GitHub Action dumps the prod database, encrypts it with a key only Oks holds, and stores it in a private repo. Without the key the file is unreadable.
- Landing page: "Start avoiding" links to `/signup`, "Log in" to `/login` on the app's address once it is live.

## 11. Free tier budget

| Service | Free limit (checked 2026-12-06) | Expected MVP use |
|---|---|---|
| Supabase | 500 MB DB, 50k MAU, 1 GB storage, 5 GB egress, 2 projects | Well under. Avatars at 256 px are about 20 KB each. |
| Vercel Hobby | 100 GB transfer, 1M function calls; personal, non-commercial use | Static files only. Fine while there's no paid plan in the app. |
| Resend | 3,000 emails a month, 100 a day, 3 domains, all regions | One verify + rare resets per user. The 100 a day cap limits a launch day to about 100 sign-ups. |
| Umami Hobby | 100k events a month, 1 website, 6 months of data | Fine. |
| Turnstile | Free | Fine. |
| GitHub Actions | 2,000 minutes a month on private repos, unlimited on public | A CI run with local Supabase takes about 5 minutes, so about 400 runs a month. |

## 12. Risks

- R1. Supabase pauses a free project after a week with no activity. The weekly ping (section 10) keeps both awake; a paused project wakes from the dashboard in a few minutes.
- R2. Resend needs a domain we control to send to anyone other than ourselves. Decided: a free is-a.dev subdomain (section 13).
- R3. Vercel Hobby is for non-commercial use. If the app ever charges money, it moves to Pro or to Netlify.
- R4. Supabase free has no backups we control and no point-in-time restore. The encrypted weekly dump covers it.
- R5. Email deliverability: verification emails may land in spam until the domain has SPF and DKIM records, which Resend walks through.
- R6. Resend's 100 emails a day. Turnstile and the Supabase email rate limit protect it; a viral day would still hit it.

## 13. Decisions

Decided:
- Backend: Supabase, EU region (this doc, 2026-12-06).
- Hosting: Vercel Hobby. Confirmed by Oks 2026-12-06. Kept by Oks 2026-12-07 after the DPA check: Vercel Hobby has no DPA, accepted for a portfolio project. The privacy policy lists Vercel without one. Revisit if the app grows or moves to Pro, or switch to Cloudflare Pages (free, DPA in its terms).
- Language: TypeScript, though the landing page skips it. Confirmed by Oks 2026-12-06.
- Sending domain (R2): a free is-a.dev subdomain. Confirmed by Oks 2026-12-06. Not chosen: Gmail SMTP (personal sender, tied to Oks's Google account).
  - Split by Oks 2026-12-20, after reading is-a.dev's terms (31 Aug 2026), which bar root subdomains behind a login page: the landing page (no login) and Resend use the root, for example `notodo.is-a.dev`; the app uses a nested name, for example `app.notodo.is-a.dev`. Resend's DKIM and SPF records and Vercel's `_vercel` check are nested files in the same is-a.dev repo.
  - Oks writes the is-a.dev pull requests by hand: their rules close requests written by AI. The landing page must be live on Vercel first, since reviewers want a working site.
  - Volunteers review requests, so approval can take days and can be refused. Fallback: buy a domain (about $10 to $15 a year).
- Cross-device timer: refetch when the tab regains focus; Realtime only if that feels slow. Confirmed by Oks 2026-12-06.
- Error monitoring: none at launch; Vercel and Supabase logs cover the first weeks. Add Sentry's free plan once real users arrive (task q10 in the tracker). Confirmed by Oks 2026-12-06.
- Backups: the encrypted weekly dump in section 10, running before real users arrive. Confirmed by Oks 2026-12-06.
- Activity log (PRD 7.11): ships in the MVP, at `/log`. Reads sessions and adjustments; no extra tables. Confirmed by Oks 2026-12-06.
- Auto stop check: every 5 minutes. Users see no difference from every minute, because the saved end is always exactly 12 hours and the display stops at 12:00:00 (technical choice, 2026-12-06).
- Negative corrections: a week total never shows below 0. Confirmed by Oks 2026-12-07.

Open: none.
