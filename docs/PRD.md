# PRD: Not To Do web app (MVP)

Status: draft 2, updated 2026-12-07
Owner: Oks (product designer)
Readers: Oks, Claude Code
Related docs (later): `design.md`, `architecture.md`, `agent.md`

## 1. Summary

Not To Do is a web app that tracks the work people avoid. A user adds a task they plan to dodge, picks what they do instead, starts a timer, and watches the avoided time add up. The landing page (repo `not-to-do`) sells the joke; this app delivers it.

The MVP is a portfolio and learning project that real people, Oks included, will use. It needs real accounts and stored data.

## 2. Goals

- G1. Ship a working app where a person registers, creates not-to-dos, tracks avoided time, and sees it summed per week.
- G2. Keep every user's data private to that user.
- G3. Give Oks a simple admin view of who signed up and who comes back.
- G4. Match the landing page's voice and visual language.

## 3. Success metrics

- M1. Registered users (primary for MVP).
- M2. Weekly active users (WAU): users who create, edit or track a not-to-do in a rolling 7 days.
- Both visible in the admin panel. No targets set yet.

## 4. Users

One persona: an individual office worker who procrastinates and finds it funny. Uses a desktop browser during work hours, sometimes a phone. No teams, managers or shared workspaces in the MVP.

## 5. Scope

### In the MVP
1. Accounts: sign up, verify email, sign in, log out, reset password, delete account.
2. Not-to-dos: create, edit, track time, change status, archive, delete.
3. Instead activities: preset list plus user-created ones.
4. Projects: managed list on its own page; create, rename, archive, delete.
5. Not-to-do's board: kanban by status.
6. Dashboard: today's not-to-dos and weekly stats.
7. Profile and settings: name, avatar, password, delete account.
8. Onboarding: one sample not-to-do on first login.
9. Admin panel for Oks: users and the two metrics.
10. Legal basics: privacy policy page, privacy-friendly product analytics.
11. Activity log: history of tracking sessions.
12. Archive page: archived projects and not-to-dos in one place.

### Out of the MVP
- Analytics page (stats live on the dashboard only).
- Upgrade Plan and any payments.
- Game layer (high score, levels, streaks, badges): to be defined. Keep the idea of an activity roulette: a spin that picks a random Instead activity.
- Advanced recommendations: a specific series to watch, a specific game to play, and so on, instead of a generic activity.
- Favorite Instead activities: add and remove favorites to pin them at the top of the picker.
- Reminders and notifications for the When field.
- Interactive onboarding or tours.
- Teams, sharing, collaboration.
- Native or installable (PWA) app.
- Languages other than English.

## 6. Core concepts

### Not-to-do
| Field | Rules |
|---|---|
| Title | Required. 1 to 120 characters. |
| Project | Optional. One project from the user's list. Empty shows as "No project". |
| When | Optional. Date and time label. No reminders. |
| Instead | Required. One Instead activity. |
| Estimation | Optional. Hours and minutes, for example 3h. |
| Tracked time | Computed: sum of all tracking sessions plus manual adjustments. Shown as `1h 32m`. |
| Status | One of three, see below. Default Planning to Avoid. |
| Archived | Flag, separate from status. Default off. |

### Statuses
1. Planning to Avoid: created, not tracked yet.
2. Actively Avoiding: tracking has started at least once.
3. Successfully Avoided: the user marked it complete.

### Instead activities
- Preset list of 30, from the landing page's Ways out section (`src/data/ways-out.js` in the landing repo), each with an emoji.
- Users can add their own (name plus emoji), edit and delete them. Deleting one in use asks the user to pick a replacement.

### Projects
- A project has a name. Users create, rename, archive and delete projects on the Projects page.
- Deleting a project with not-to-dos moves them to "No project" after a confirmation.

### Tracking sessions
- A session has a start and an end. The running session has no end yet.
- Tracked time of a not-to-do = sum of session lengths plus manual adjustments.

## 7. User stories and acceptance criteria

### 7.1 Accounts

**A1. Sign up.** As a visitor, I create an account so my avoided time is saved.
- Fields: name, email, password (at least 8 characters).
- A verification email is sent. The user cannot use the app until the email is verified.
- An existing email shows an error without revealing whether that account is verified.
- The landing page's "Start avoiding" button leads here; "Log in" leads to A2.

**A2. Sign in and log out.** As a user, I sign in with email and password and log out from any page. The screens say "Sign in" (Paper, decided 2026-12-20); the URL stays `/login`.
- Wrong credentials show one generic error.
- The session persists across browser restarts until logout.

**A3. Reset password.** As a user, I get a reset link by email and set a new password.
- The link expires after 1 hour and works once.

**A4. Delete account.** As a user, I delete my account and all my data.
- Requires the current password.
- All the user's not-to-dos, sessions, projects, custom activities and avatar are deleted permanently.

### 7.2 Onboarding

**O1. Sample not-to-do.** As a new user, I see one sample not-to-do on my first login so the app is not empty.
- Created once, on first login: "Prototype for usability testing", Instead "Video gaming", When today, Estimation 3h, status Planning to Avoid.
- It behaves like any other not-to-do and can be deleted.

### 7.3 Not-to-dos

**N1. Create.** As a user, I add a not-to-do from the dashboard or the board.
- "Add new not-to-do" opens a modal (full screen on phones) with the fields in section 6.
- Saving adds it to Planning to Avoid and to the dashboard if its When is today.

**N2. Edit.** As a user, I change any field of a not-to-do.
- Opening a card opens the same modal as N1, filled in.
- Tracked time can be edited manually (see T5).

**N3. Change status.** As a user, I move a not-to-do between statuses.
- Dragging a card between board columns changes its status. A keyboard and menu alternative exists.
- The not-to-do card also has a status control, on the board and on the dashboard.
- Starting a timer on a Planning to Avoid not-to-do moves it to Actively Avoiding.
- "Complete" sets Successfully Avoided and stops its timer if it runs.
- A Successfully Avoided not-to-do can be moved back.

**N4. Archive.** As a user, I archive a not-to-do to clear the board without losing its time.
- Archived not-to-dos leave the board and the dashboard.
- Their tracked time still counts in weekly stats.
- They appear on the Archive page (7.12), where the user restores them.

**N5. Delete.** As a user, I delete a not-to-do.
- Asks for confirmation. Deletion is permanent.
- Its sessions are deleted and its time leaves the stats.

### 7.4 Time tracking

**T1. Start.** As a user, I press "Start avoiding" on a card and the timer starts.
- Only one timer runs per user. Starting another one stops the running one first and saves its session.
- The button shows the running time with a stop icon (the landing's stopwatch look).

**T2. Stop.** As a user, I press the running button and the timer stops.
- The session is saved. The card shows the new total.

**T3. Resume and add up.** As a user, I start the same not-to-do again and the new time adds to its total.
- Each start creates a new session. The total never resets.

**T4. Survive closing.** As a user, I close the tab or the browser and the timer keeps counting.
- The start time is stored on the server. On return, the app shows the correct running time.
- The timer also shows as running on another device of the same user.

**T5. Edit time.** As a user, I correct the tracked time of a not-to-do by hand.
- The user sets a new total in hours and minutes. The difference is stored as a manual adjustment dated today.
- The total cannot go below 0.

**T6. Auto stop.** As a user, I don't lose a day's stats to a timer I forgot.
- A timer that runs 12 hours stops by itself; the session ends at the 12-hour mark.
- On my next visit, a notice says the timer stopped and offers to correct the time (T5).

### 7.5 Instead activities

**I1. Pick.** As a user, I pick an Instead activity when creating or editing a not-to-do.
- The picker shows the preset list and my own activities, each with its emoji.
- The picker is searchable by name.

**I2. Create custom.** As a user, I add my own Instead activity.
- Fields: name (1 to 40 characters) and emoji.
- Available from the picker and from Settings.
- Names are unique per user, presets included.

**I3. Manage custom.** As a user, I rename or delete my own activities in Settings.
- Presets cannot be renamed or deleted.
- Deleting an activity in use asks me to pick a replacement for the not-to-dos that use it.

### 7.6 Projects

**P1. Manage.** As a user, I create, rename, archive and delete projects on the Projects page.
- Each project shows its count of active not-to-dos and its total tracked time.
- Project names are unique per user.
- Opening a project shows the Not-to-do's board filtered by that project (B2). Projects have no board of their own.

**P2. Assign.** As a user, I assign a project when creating or editing a not-to-do.

**P3. Archive.** As a user, I archive a finished project to clear the Projects page without losing its time.
- An archived project leaves the Projects list, the project picker and the board filter.
- Its not-to-dos are archived with it (N4). Their tracked time still counts in weekly stats.
- Archived projects appear on the Archive page (7.12). Restoring a project restores the not-to-dos that were archived with it.

### 7.7 Board (Not-to-do's page)

**B1. Kanban.** As a user, I see my not-to-dos in three columns: Planning to Avoid, Actively Avoiding, Successfully Avoided.
- Cards show title, project, When, Instead, Estimation, tracked time and the Start avoiding button.
- Archived not-to-dos are hidden.

**B2. Filter.** As a user, I filter the board by project.

### 7.8 Dashboard

**D1. Today.** As a user, I see "Today's Not-to-do's": not-to-dos whose When is today, plus any with a running timer.
- Empty state invites the user to add one.

**D2. Your Activity.** As a user, I see my top 3 Instead activities by tracked time this week.

**D3. Week total.** As a user, I see my total tracked time this week and the change in percent compared with last week.
- The week runs Monday to Sunday in the user's browser time zone.
- No data last week: show the total without a comparison.

### 7.9 Profile and settings

**S1. Name.** As a user, I change my name.
- 1 to 60 characters. The dashboard greeting updates at once.

**S2. Avatar.** As a user, I upload or remove an avatar.
- JPG, PNG or WebP, up to 2 MB, cropped to a square.
- Without an avatar, my initials show.

**S3. Password.** As a user, I change my password.
- Requires the current password. The new one follows the A1 rules.
- Other sessions are logged out after the change.

**S4. Delete account.** As a user, I delete my account from Settings.
- Follows A4.

**S5. Activities.** As a user, I manage my custom Instead activities from Settings.
- Follows I2 and I3.

### 7.10 Admin panel

**AD1. Access.** Only accounts with the admin role (Oks) open the admin panel. Others get a not-found page.

**AD2. Users.** As admin, I see a list of users: name, email, sign-up date, last active date, count of not-to-dos.
- Sorted by sign-up date, newest first. Searchable by email.

**AD3. Metrics.** As admin, I see registered users (total and per week) and WAU.

**AD4. Manage.** As admin, I disable or delete a user account.
- The admin never sees a user's not-to-do titles or activities.

### 7.11 Activity log

**L1. History.** As a user, I see a log of my tracking sessions, newest first.
- Each entry: date, start and end time, duration, not-to-do title, Instead activity, project.
- Manual time adjustments (T5) appear as their own entries.
- Grouped by day, with a daily total.
- Filter by project and by Instead activity.
- Empty state in the product voice.

### 7.12 Archive page

**AR1. Browse.** As a user, I see everything I archived on one Archive page.
- Two groups: Projects and Not-to-dos. Each shows its tracked time and archive date, newest first.
- Not-to-dos archived with a project show under that project.

**AR2. Restore.** As a user, I restore an archived project or not-to-do.
- A restored not-to-do returns to the board with the status it had.
- Restoring a not-to-do whose project is still archived moves it to "No project", after a confirmation.

**AR3. Delete.** As a user, I delete an archived item permanently.
- Asks for confirmation. Follows N5 for not-to-dos and section 6 for projects.

## 8. Content and voice

- Copy follows the landing page: deadpan and supportive, procrastination as a serious metric, no guilt.
- No exclamation marks. No em or en dashes.
- The main action always reads "Start avoiding".
- Errors and empty states stay in the same voice, and still say plainly what went wrong and what to do.

## 9. Non-functional requirements

- Privacy: every record belongs to one user. The server enforces per-user access; one user can never read or change another user's data. Covered by automated tests.
- GDPR: privacy policy page, account deletion (A4), data export on request by email for the MVP, EU-friendly hosting where free tiers allow it.
- Product analytics: privacy-friendly and cookieless, so no cookie banner is needed. Events: sign up, verify, create not-to-do, start timer.
- Accessibility: WCAG 2.1 AA, full keyboard use including the board, visible focus, `prefers-reduced-motion` respected.
- Devices: desktop first, responsive down to 375px wide. Latest two versions of Chrome, Safari, Firefox and Edge.
- Performance: first load under 2.5 s LCP on a mid-range phone. Timer display updates every second without drift.
- Cost: free tiers only.
- Language: English only. Times shown in the user's browser time zone.

## 10. Dependencies and decisions

- Repo: a new repo for the app, separate from the landing page.
- Stack, backend and hosting: decided in `architecture.md`. Free tiers. Vercel and Netlify are both candidates.
- Visual design: `design.md`, built on the landing page's tokens and the Figma UI Kit.
- Landing page: "Start avoiding" and "Log in" link to the app once it is live. Waitlist signups (Netlify form) get an invite email by hand.

## 11. Decisions confirmed

1. Sign-up uses email and password with email verification; no Google sign-in in the MVP. Confirmed 2026-12-06.
2. Sign-up is open to anyone with the link. Confirmed 2026-12-06.
3. Archived is a flag separate from the three statuses. Confirmed 2026-12-06, with a separate Archive page (7.12).
4. Deleting a project moves its not-to-dos to "No project". Confirmed 2026-12-06.
5. "Today's Not-to-do's" means When is today, plus anything running. Confirmed 2026-12-06.
6. A running timer stops automatically after 12 hours (T6). Confirmed 2026-12-06.
7. Account deletion and email-based data export are in the MVP because GDPR requires them. Confirmed 2026-12-06.
8. The Activity log (7.11) ships in the MVP. Confirmed 2026-12-06.

## 12. Later releases

Analytics page, game layer (including the activity roulette), advanced recommendations, reminders, favorite activities, interactive onboarding, self-service data export, Google sign-in, teams.
