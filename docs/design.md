# design.md: Not To Do web app

Approved by Oks, 7 December 2026 (draft 3). All open questions resolved; ready for agents.md. Second doc in the set: PRD.md, design.md, agent.md, architecture.md.

Sources:
- Paper file "Nimble honey", page Components (artboard "Components · 1440") and page Interface Sketched (artboard "Dashboard", 1440x960).
- Landing repo `src/styles/tokens.css` (checked 2026-12-06).
- IA draft 4 (`app-docs/ia/index.html`) and PRD draft 2 for the screens and the components they need.

How to read this file:
- Tokens are CSS custom properties. Whatever the stack in architecture.md, they live in one `tokens.css` and every component reads them.
- Three color tiers, as on the landing page: primitives (values only), semantic roles (`--color-{property}-{role}`), component tokens. Components read roles and component tokens, never primitives. No hex in a token name.
- "Designed" means the value comes from the Paper file. "Proposed" means the screen needs it but no design exists yet; treat it as a default until Oks designs it.

## 1. What carries over from the landing page

Kept as is: the color primitives and roles, the 4px space scale, weights, line heights, tracking, the button family, radius, the card shadow, overlays for hover and pressed, focus ring, breakpoints.

Changed for the app:
- Content width: 1280px (landing 1120px). The dashboard runs three columns across 1280.
- Page title: H2 64px Imbue stays, but the app has one title per page and no section rhythm, so the landing section gaps (`--gap-section-*`, `--offset-section-top`) do not apply.
- Display numbers: the dashboard's "47h 30m" is Spline Sans 600, not Imbue. App numbers use the text font (the `number-*` styles, section 3.2).
- Header: the app header pill carries logo, nav links and avatar, with a stronger shadow than the landing header.

Dropped (landing only): hero and statement sizes, `--text-number-l` and `-xl`, the reveal and intro motion set, wipe and Ways out values, sky gradient stops (the app shows one background photo), masks, checkbox colors.

## 2. Color

### 2.1 Primitives

| Token | Value |
|---|---|
| `--color-white` | #FFFFFF |
| `--color-gray-100` | #E9E9F4 |
| `--color-gray-200` | #E6E6EA |
| `--color-gray-400` | #888888 |
| `--color-gray-450` | #6B7280 (new: nav links and the page header rule in the design) |
| `--color-gray-500` | #4B5563 |
| `--color-gray-900` | #111827 |
| `--color-blue-50` | #F3F7FC |
| `--color-blue-100` | #EAF3FF |
| `--color-pink-400` | #FF96EA |
| `--color-yellow-400` | #FACC15 |
| `--color-red-500` | #D92F4D (Paper and code match since 2026-12-07; #E33C58 failed AA with white text) |
| `--color-black` | #000000 (new: shadow base only) |

### 2.2 Semantic roles

| Token | Points to | Used for |
|---|---|---|
| `--color-text-primary` | gray-900 | titles, values, buttons, active nav link |
| `--color-text-secondary` | gray-500 | labels ("When:"), "tracked", subs, stat captions |
| `--color-text-muted` | gray-450 | inactive nav links (4.83:1 on white) |
| `--color-text-subtle` | gray-400 | large text only, placeholders never |
| `--color-text-inverse` | white | text on the live red |
| `--color-surface-default` | white | cards, header pill, avatar circle, dialogs |
| `--color-surface-page` | blue-100 | page color under the photo and when it fails to load |
| `--color-surface-neutral` | gray-100 | secondary and timer button fill, disabled fill |
| `--color-surface-inverse` | gray-900 | toast |
| `--color-surface-highlight` | yellow-400 | Your Activity card, badge |
| `--color-border-subtle` | gray-200 | card dividers |
| `--color-border-strong` | gray-500 | outlined button, outlined badge |
| `--color-border-rule` | gray-450 | page header rule under the title row |
| `--color-border-tag` | gray-900 | project tag outline, rule inside the yellow card |
| `--color-accent-brand` | pink-400 | primary button |
| `--color-accent-live` | red-500 | running timer |
| `--color-text-danger` | red-500 | Delete button label, field errors |
| `--color-border-danger` | red-500 | Delete button outline, field error border |
| `--color-overlay-hover` | gray-900 at 10% | hover, layered over the fill |
| `--color-overlay-pressed` | gray-900 at 20% | pressed, layered over the fill |
| `--color-overlay-scrim` | gray-900 at 35% | behind dialogs (proposed) |
| `--color-overlay-danger-hover` | red-500 at 8% | Danger button hover (Paper, approved 2026-12-08) |
| `--color-overlay-danger-pressed` | red-500 at 16% | Danger button pressed (Paper, approved 2026-12-08) |
| `--color-surface-highlight-subtle` | yellow-400 at 20% | callouts (Paper) |
| `--color-focus-ring` | gray-900 | keyboard focus |

`--color-accent-highlight` from the landing page becomes `--color-surface-highlight`: in the app it fills a whole card, so it is a surface.

### 2.3 Contrast checked

- Secondary text on yellow: 4.93:1. Stat captions use it at full opacity (fixed in Paper 2026-12-07).
- Secondary text on gray-100: 6.27:1. Primary text on pink: 9.13:1.
- Text on the background photo: only the week total and the greeting sit on it. Keep them on the light part of the sky or give them a surface; check on every breakpoint.

## 3. Typography

Two layers, like color:
1. **Base tokens**: font families, a size scale, weights, line heights, tracking. Values only.
2. **Text styles**: one named style per job in the app (page title, field label, button...). Each style picks from the base tokens. Components use text styles, never base tokens directly.

CSS has no single "text style" token, so each style is four custom properties plus one class that applies them:
`--type-{style}-size`, `--type-{style}-weight`, `--type-{style}-line-height`, `--type-{style}-tracking`, and `.type-{style}` (sets the family too). Screen-size changes override only the `-size` property in a media query, as on the landing page. Color is not part of a style; each style lists its default color role.

### 3.1 Base tokens

Families (load only these weights, `display=swap`, with metric-matched fallbacks so text does not jump):

| Token | Value | Weights loaded |
|---|---|---|
| `--font-display` | 'Imbue', 'Imbue Fallback', Georgia, serif | 600 |
| `--font-text` | 'Spline Sans', 'Spline Fallback', Arial, sans-serif | 400, 500, 600 |
| `--font-emoji` | 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif | system |

The design's Geist (logo) and Inter (emoji) are not loaded: the logo becomes an image asset and emoji use the system font.

Size scale, ratio about 1.25 on a 4px grid:

| Token | Value |
|---|---|
| `--font-size-2xs` | 12px |
| `--font-size-xs` | 14px |
| `--font-size-s` | 16px |
| `--font-size-m` | 20px |
| `--font-size-l` | 24px |
| `--font-size-xl` | 32px |
| `--font-size-2xl` | 40px |
| `--font-size-3xl` | 48px |
| `--font-size-4xl` | 64px |

Weights: `--weight-regular` 400, `--weight-medium` 500, `--weight-strong` 600.

Line heights:

| Token | Value | For |
|---|---|---|
| `--line-height-tight` | 1 | one-line labels in a fixed box (badge) |
| `--line-height-display` | 1.05 | Imbue titles |
| `--line-height-heading` | 1.2 | Spline headings and numbers |
| `--line-height-text` | 1.5 | running text, labels, values |
| `--line-height-ui` | 20px | buttons, tabs, tracked time (fixed so control heights stay exact) |
| `--line-height-caption` | 16px | 12px text |

Tracking: `--tracking-display` -0.02em, `--tracking-heading` -0.01em, `--tracking-none` 0, `--tracking-caps` 0.04em (0.02em on phones).

Other text tokens:

| Token | Value | For |
|---|---|---|
| `--font-numeric` | tabular-nums | every changing number (timer, tracked time, totals), so digits do not shift |
| `--underline-thickness` | 1px | links, active nav |
| `--underline-thickness-hover` | 2px | link hover (Paper, approved 2026-12-08) |
| `--underline-offset` | 3px | |
| `--measure-text` | 60ch | maximum line length for paragraphs (dialogs, empty states, privacy page) |

### 3.2 Text styles

Sizes read desktop / tablet / phone; one value means no change. Family: D = display (Imbue), T = text (Spline Sans).

Titles and headings

| Style | Family, weight | Size | Line height | Tracking | Color | Used for |
|---|---|---|---|---|---|---|
| `title-page` | D 600 | 4xl / 3xl / 2xl (64/48/40) | display | display | primary | one per page: "Today’s Not-to-do’s", "Projects", "Settings" (designed) |
| `title-section` | D 600 | 2xl / 2xl / xl (40/40/32) | display | display | primary | auth cards ("Welcome Back"), dialog titles, full-page empty and error states, Not found |
| `heading-l` | T 600 | l / l / m (24/24/20) | heading | heading | primary | small dialog titles (confirm), Settings section headings |
| `heading-m` | T 600 | m (20) | heading | heading | primary | board column headers, Archive tab section headings |
| `heading-s` | T 600 | s (16) | heading | heading | primary | card group titles: "Your Activity" (designed) |
| `title-card` | T 600 | s (16) | text | none | primary | not-to-do card title, project row name (designed) |

Numbers (all use `--font-numeric`)

| Style | Family, weight | Size | Line height | Tracking | Color | Used for |
|---|---|---|---|---|---|---|
| `number-xl` | T 600 | 4xl / 3xl / 2xl (64/48/40) | heading | display | primary | week total "47h 30m" (designed) |
| `number-l` | T 600 | 2xl / 2xl / xl (40/40/32) | heading | display | primary | admin metrics, Activity log day totals |
| `number-m` | T 600 | l / l / m (24/24/20) | heading | heading | primary | Your Activity values "4h" (designed) |
| `number-s` | T 600 | s (16) | ui | none | primary | tracked time "3h 12m" on cards (designed) |
| `number-timer` | T 500 | xs (14) | ui | none | inverse | running time inside the timer button and header chip |

Running text

| Style | Family, weight | Size | Line height | Tracking | Color | Used for |
|---|---|---|---|---|---|---|
| `body` | T 400 | s (16) | text | none | primary | paragraphs, dialog text, empty-state lines |
| `body-medium` | T 500 | s (16) | text | none | primary | greeting "Hi, Jonathan!", week total caption (designed) |
| `body-muted` | T 400 | s (16) | text | none | secondary | week comparison "15% more than last week" (designed), subtitles under titles |
| `small` | T 400 | xs (14) | text | none | primary | secondary paragraphs, table cells, list meta |

UI text

| Style | Family, weight | Size | Line height | Tracking | Color | Used for |
|---|---|---|---|---|---|---|
| `label` | T 400 | xs (14) | text | none | secondary | field labels "When:", "tracked", stat captions (designed) |
| `value` | T 500 | xs (14) | text | none | primary | field values "Today, 2:00 PM", menu items (designed) |
| `button` | T 500 | xs (14) | ui | none | primary | all buttons, timer button idle, tabs (designed) |
| `nav` | T 400 | xs (14) | text | none | muted, active primary | header links (designed) |
| `link` | inherits size | 500 | inherits | none | primary | inline links: underline token, never color alone |
| `input` | T 400 | s (16) | text | none | primary | text typed into fields; 16px stops phones zooming in |
| `input-label` | T 500 | xs (14) | text | none | primary | labels above fields |
| `helper` | T 400 | 2xs (12) | caption | none | secondary | hints under fields, character counts |
| `error` | T 500 | 2xs (12) | caption | none | live red | field errors, always with an icon or text prefix |
| `caption` | T 400 | 2xs (12) | caption | none | secondary | timestamps, column counts, footnotes |
| `tag` | T 600 | 2xs (12) | caption | none | primary | project tag (designed) |
| `badge` | T 600, caps | 2xs (12) | tight | caps | primary | status and sample badges (designed) |
| `overline` | T 600, caps | 2xs (12) | caption | caps | secondary | table headers in Admin, group labels in menus |
| `tab-bar` | T 500 | 2xs (12) | caption | none | muted, active primary | phone bottom tab labels |
| `toast` | T 500 | xs (14) | text | none | inverse | toast message |

Emoji: Instead activities and the greeting avatar set the emoji in `--font-emoji` at the style's size; the greeting avatar emoji is `--font-size-xl` (32px).

### 3.3 Rules

- One `title-page` per page, as the page's `<h1>`. Headings follow document order (`h2` for dialog and section titles), whatever style they wear.
- Titles in Imbue only at 32px and up; below that, use a Spline heading.
- Use `text-wrap: balance` on titles and `pretty` on paragraphs.
- Long user text (titles, project names) wraps to two lines on cards, then truncates with an ellipsis; the full text shows in the Details dialog.
- Phones: sizes step down as in the tables; nothing goes below 12px, and inputs stay 16px.
- Copy uses curly apostrophes and quotes (’ “ ”), never straight ones.
- Never fake bold or italic (`font-synthesis: none`): only the loaded weights exist.

### 3.4 Mapping from the landing tokens

| Landing | App |
|---|---|
| `--text-h2` | `title-page` (64, same size, now one per page) |
| `--text-h3` | `heading-l`, `number-m` |
| `--text-body` | `body`, `body-medium`, `title-card` |
| `--text-small` | `label`, `value`, `button`, `nav` |
| `--text-caption` | `tag`, `badge`, `caption`, `helper` |
| `--text-number-s`, `-m` | `number-l`, `number-xl` (Spline Sans instead of Imbue) |
| `--text-hero-title`, `--text-statement`, `--text-number-l`, `-xl` | not used |

## 4. Space, size, shape

Space (4px base): `--space-1` 4, `--space-2` 8, `--space-3` 12, `--space-4` 16, `--space-5` 24, `--space-6` 32, `--space-7` 48, `--space-8` 64, `--space-9` 96.

Layout:

| Token | Value | Note |
|---|---|---|
| `--layout-content-max` | 1280px | app content and header width |
| `--layout-page-padding-x` | 80px desktop, 32px tablet, 16px phone | design shows 80 at 1440; smaller sizes proposed |
| `--layout-page-padding-top` | 24px | header distance from the top |
| `--layout-stack-gap` | 24px (`--space-5`) | header, page header and content |
| `--layout-column-gap` | 24px (`--space-5`) | dashboard columns (Paper, 2026-12-23) |
| `--layout-side-column` | 302px | dashboard left and right columns; centre takes the rest (Paper, 2026-12-23) |
| `--layout-card-gap` | 16px (`--space-4`) | between stacked cards |

Sizes:

| Token | Value | Used for |
|---|---|---|
| `--size-button-height` | 56px | standard button |
| `--size-button-compact-height` | 44px | compact button, header |
| `--size-timer-button-height` | 36px | timer button in cards |
| `--size-timer-button-running-width` | 136px | timer button while running, from the landing page |
| `--size-field-height` | 44px | text fields (6.15) |
| `--size-checkbox` | 20px | checkbox box (6.15) |
| `--size-touch-target` | 44px | minimum hit area; the 36px timer button gets a 44px hit area |
| `--size-avatar-s` | 32px | header avatar, icon circle |
| `--size-avatar-m` | 56px | greeting avatar |
| `--size-icon` | 24px, stroke 1.5px | button icons |
| `--size-icon-s` | 8x12px | play triangle in the timer button |
| `--size-dialog-width` | 520px | dialogs (designed) |
| `--size-auth-card-width` | 410px | auth cards: sign up, sign in, password reset (Paper auth artboards, 2026-12-20) |
| `--size-focus-ring` | 3px, offset 3px | as landing |

Radius: `--radius-card` 24px (cards, dialogs), `--radius-pill` 999px (buttons, fields, header, tags, badges, avatars), `--radius-checkbox` 4px (checkbox), `--radius-callout` 16px (callouts and info notes inside cards, from Paper).

Borders: 1px everywhere in the design.

Shadows:
- `--shadow-card`: 0 8px 24px rgb(20 20 20 / 8%). Not-to-do card.
- `--shadow-header`: 0 8px 8px rgb(0 0 0 / 15%). Header pill (the design uses a drop-shadow filter; a box-shadow with the same values is fine).
- `--shadow-float`: 0 16px 48px rgb(20 20 20 / 16%). Dialogs, auth cards, menus.

## 5. Motion, layers, breakpoints

Motion (from landing, trimmed): `--duration-micro` 100ms (hover, press), `--duration-fast` 150ms, `--duration-dialog` 200ms (proposed, dialog fade and rise), `--ease-standard`, `--ease-enter`, `--ease-exit` as landing. Reduced motion: no movement, instant state changes.

Z layers: `--z-content` 1, `--z-header` 10, `--z-menu` 20, `--z-dialog` 30, `--z-toast` 40.

Breakpoints: 390 phone, 768 tablet, 1280 desktop, 1440 wide. The PRD says desktop first, so the design starts at 1440; code still writes the phone layout as the base and adds the larger ones.

## 6. Components

Format: purpose, anatomy, variants and states, tokens, accessibility. Every interactive component has default, hover, pressed, focus and disabled. Hover and pressed always layer the overlay tokens over the fill; no shadow, lift or shrink.

### 6.1 Button (designed)
- Pill, label in the `button` style, optional 24px icon 8px before the label.
- Variants: Primary (`--color-accent-brand`), Secondary (`--color-surface-neutral`), Outlined (1px `--color-border-strong`, no fill), Danger (Outlined with `--color-border-danger` and `--color-text-danger`, for Delete; 4.7:1 on white; may change later).
- Sizes: default 56px tall, compact 44px. Side padding 32px default, 24px compact. Dashboard "New Not-to-do" is Primary default with a plus icon, 200px wide.
- Disabled: neutral fill, secondary text, no border.
- Real `<button>`, or `<a>` when it navigates.

### 6.2 Timer button (designed, running state proposed)
- Pill 36px tall, 12px sides, neutral fill, label "Start avoiding" plus play triangle, 8px gap.
- States: idle (as above), hover, pressed, running.
- Running: `--color-accent-live` fill, inverse text, label shows elapsed time (h:mm:ss) and a stop square; fixed width so the ticking digits do not shift the row (landing used 136px). `number-timer` style.
- `aria-pressed` reflects running; accessible name "Start avoiding {title}" / "Stop {title}".

### 6.3 Header (designed for desktop)
- White pill, full content width, 16px padding, `--shadow-header`.
- Three zones: left logo, centre nav links (24px apart), right avatar. Left and right zones share the spare width equally so the nav stays centred.
- Nav link: `nav` style. Active: primary text, 1px underline. Inactive: `--color-text-muted`. Use `aria-current="page"`.
- Links per IA: Dashboard, Not-to-do’s, Projects (Activity log if it ships). The design's "Analytics" is out per PRD.
- Timer chip (proposed): appears between nav and avatar while a timer runs; same look as the running timer button.
- Phone: logo and avatar only; nav moves to the bottom tab bar.

### 6.4 Logo (to be designed)
- Oks will design a logo. In code it is an SVG asset with no text tokens: 32px tall in the header, with `alt="Not To Do"`.
- Links to Dashboard.

### 6.5 Avatar (designed)
- Small 32px: photo, circle, 1px `--color-border-tag` outline inside. Opens the avatar menu.
- Medium 56px: white circle with emoji at 32px (greeting).
- Fallback when no photo: initials on neutral fill (proposed).

### 6.6 Avatar menu (proposed)
- Floating list under the avatar: Archive, Settings, Admin (admin role only), Log out.
- White surface, `--radius-card`, `--shadow-float`, 8px padding, rows 44px, `value` style, hover overlay.
- Menu button pattern: `aria-haspopup`, arrow keys, Escape closes and returns focus.

### 6.7 Page header (designed)
- Row with 16px vertical padding and a 1px `--color-border-rule` bottom rule.
- Left 340px: greeting (medium avatar + "Hi, {name}!" in `body-medium`, 16px apart). Centre: page title, Imbue, centred. Right 340px: page action button, right aligned.
- Pages without a greeting keep the left zone empty so the title stays centred.

### 6.8 Not-to-do card (designed)
- White, `--radius-card`, 24px padding, `--shadow-card`. Three blocks split by 1px `--color-border-subtle` rules.
- Top (12px under, 8px gap): title (`title-card`), project tag.
- Middle (12px padding top and bottom, 12px gap): three equal fields, When, Instead, Estimation.
- Bottom (12px top): tracked time left, timer button right.
- States: idle, running (timer button running), done (proposed: "Successfully Avoided" badge, no timer button), archived not shown.
- Whole card opens the Details dialog; the timer button and the card menu are separate targets inside it. Card menu (proposed): 32px icon button, top right, holds status change, archive, delete.
- Compact variant for the board column (proposed): title, tag, tracked time and timer button; When, Instead and Estimation hidden.

### 6.9 Field (designed)
- Label (`label` style, ends with a colon) over value (`value` style). Instead value starts with its emoji and a space.
- Use a `<dl>` with `<dt>` and `<dd>` per field.

### 6.10 Project tag (designed)
- Pill, 1px `--color-border-tag`, 4px by 8px padding, `tag` style.
- "No project" shows nothing. Long names truncate with an ellipsis at the card width.
- Proposed: on the board it acts as a filter link.

### 6.11 Badge (designed)
- Filled: `--color-surface-highlight`, pill, 4px by 8px, `badge` style.
- Outlined: 1px `--color-border-strong`, 2px by 4px.
- Use for status ("Successfully avoided"), sample not-to-do ("Sample"), admin role.

### 6.12 Stat card, Your Activity (designed)
- Yellow `--color-surface-highlight`, `--radius-card`, 24px padding, 16px gap.
- Header row: "Your Activity" (`heading-s`) and a 32px white circle with an emoji, 16px under it a 1px `--color-border-tag` rule.
- Three equal stats: value (`number-m`, centred), label (`label`, centred, two lines max).
- Empty state (proposed): "Nothing avoided yet this week." in small secondary.

### 6.13 Week total (designed)
- Centred, no surface, 24px vertical padding, 16px gap: value (`number-xl`), caption (`body-medium`), comparison (`body-muted`) with an arrow.
- Use text arrows ("Up 15% on last week") or an icon with a text alternative; the design's emoji arrow reads poorly to screen readers.

### 6.14 Dialog (designed: Add and Details popups)
- Centred over a `--color-overlay-scrim`, 520px wide, `--color-surface-default`, `--radius-card`, `--shadow-float`, 32px padding, 24px between parts. Phones: full screen.
- Header: title in `title-section` with a 1px `--color-border-rule` line under it (16px below the text); close icon button (24px icon, 44px hit area) top right, `--color-text-primary`.
- Add not-to-do: fields stacked 16px apart (Project, Title, When, Instead, Duration), then actions right aligned, 16px apart: Cancel (Secondary), Add New Not-to-do (Primary with plus icon).
- Details: project tag, a `--color-surface-highlight` callout (`--radius-callout`, 24px padding) with `heading-s`, `small` and the timer button, then fields in two columns (`label` over `value`), then actions: Close (Secondary) left; Delete (Danger) and Edit (Outlined) right.
- The same shell holds confirm dialogs (6.19) and the auth cards (sign up, sign in, password reset), which sit centred on the background photo without a scrim. Auth cards are `--size-auth-card-width` (410px) wide, with a title and a one-line subtitle 8px apart above the rule (Paper, 2026-12-20).
- Dialog pattern: `role="dialog"`, `aria-modal`, focus trap, Escape closes, focus returns to what opened it.

### 6.15 Form fields (proposed)
- Text input, select, date and time, duration. 44px tall, `--radius-pill`, 1px `--color-border-strong`, 16px sides, text in `input`, placeholder and icons (including the password eye) in `--color-text-muted` (Paper auth artboards, 2026-12-20). Label above in `input-label`, 8px gap; `helper` and `error` text under.
- Focus: focus ring token. Error: red-500 border and message, text never relies on color alone.
- Checkbox: 20px box, `--radius-checkbox` 4px, 1px `--color-border-strong` outline on white. Checked: `--color-text-primary` fill with a white tick. Label in `small`, 8px to the right; the whole row is the hit area (44px tall). Real `<input type="checkbox">`.
- Instead picker: searchable list of the 30 presets with emoji, plus "Create {name}" as the last row.

### 6.16 Board column (proposed)
- Three columns: Planning to Avoid, Actively Avoiding, Successfully Avoided. Column header in `heading-m` with a count in `caption`, cards stacked 16px apart.
- Drag to change status, with the card menu as the keyboard path.

### 6.17 Tabs (proposed)
- For Settings and Archive. Pill segmented control on neutral fill, active tab white with primary text. `role="tablist"`, arrow keys.

### 6.18 Bottom tab bar (proposed, phones)
- Fixed white bar, 64px plus safe area, tabs Home, Board, Projects, (Log), Me: icon over a `tab-bar` label, active in primary text, inactive muted.

### 6.19 Feedback (proposed)
- Toast: bottom centre, gray-900 surface, `toast` style, 4s, with Undo for archive and delete. `role="status"`.
- Confirm dialog: for delete and account deletion; Primary for the safe choice, Outlined for the destructive one, destructive label names the thing deleted.
- Empty states: one line of deadpan copy plus the page action button.

## 7. Open questions for Oks

1. Logo: resolved, Oks will design a logo; the Geist wordmark and its tokens are removed.
2. Red: resolved 2026-12-07, Paper's `--color-red-500` is now #D92F4D, matching the code.
3. Gray: resolved 2026-12-07, Paper is the source of truth, so #6B7280 stays as `--color-gray-450` (`--color-text-muted`, `--color-border-rule`).
4. Numbers font: resolved 2026-12-07, app numbers stay Spline Sans 600 for readability (may change later).
5. Stat captions: resolved 2026-12-07, Oks set them to `--color-text-secondary` at full opacity (4.93:1 on yellow).
6. Apostrophes: resolved 2026-12-07, curly everywhere. The Paper title still needs the fix (Paper edits blocked until the weekly limit resets).
7. Field shape: resolved 2026-12-07, fields are 44px pills (`--radius-pill`).
8. Callout radius: resolved 2026-12-07, Oks added `--radius-callout` 16px in Paper.
9. Checkbox: resolved 2026-12-07, spec in 6.15.
10. Destructive button: resolved for now 2026-12-07 (may change later), Danger variant in 6.1.
11. Social sign-in: resolved 2026-12-07, Oks removed the Google and Facebook buttons from the auth screens (none in the MVP, per PRD).
12. Paper token gaps: resolved 2026-12-07. Oks added `--line-height-caption` in Paper. Shadows stay as literal values in Paper (no shadow token type); this file and the code keep them as `--shadow-*` tokens.
