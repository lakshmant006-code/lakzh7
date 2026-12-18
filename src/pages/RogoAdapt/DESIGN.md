# Rogo · Adapt: design system

The design language of the Rogo workspace prototype at `/rogo` (unlisted, full screen). It follows the six "Adapt" frames in the Figma file. All styles live in plain CSS in `RogoAdapt.css`, scoped under `.rg-app`; Tailwind is not used here.

All clients, people and figures in the demo are fictional.

---

## 1. Principles

1. **Quiet by default.** White canvas, warm greys, one deep green. Colour appears only to signal state.
2. **Serif for voice, sans for work.** Headings and numbers use Libre Baskerville. Everything you read or act on uses Inter.
3. **Short copy.** One line of explanation at most. No eyebrows, no marketing.
4. **Motion explains change.** Things rise in and settle with a soft spring. Opening a message is a quiet fade, never a jump. Nothing loops unless it is live.
5. **Elevation through rings, not borders.** A raised surface never has a border plus a shadow; it uses a smooth shadow ring (§5).
6. **No visible scrollbars.** Panes still scroll; inner scrollers carry `data-lenis-prevent`.

---

## 2. Colour

### Core tokens (`.rg-app`)

| Token | Value | Use |
|---|---|---|
| `--rg-ink` | `#232323` | Primary text, focus outline, active marks |
| `--rg-mute` | `#626262` | Secondary text, icons |
| `--rg-line` | `#e9e9e8` | Hairlines, input borders |
| `--rg-stone` | `#fafaf9` | Sidebar, quiet panels, KPI tiles |
| `--rg-green` | `#2f5d50` | Brand accent: live, progress, success |
| `--rg-amber` | `#a8742a` | Needs review, warnings |

Neutral fills, from light to dark: `#f7f7f6`, `#f5f5f4`, `#f1f1f0`, `#eeeeed`, `#e6e6e5`, `#dededd`.

### Status pills

| State | Background | Text / dot |
|---|---|---|
| Needs review | `#fbf3e6` | `--rg-amber` |
| Analyzing / Live | `#e8f0ec` | `--rg-green` (Live dot pings) |
| In progress / Scheduled | `#eef1f4` | `#4f6475` |
| Done / Paused | `#f1f1f0` | `--rg-mute` |

### Data colours

- Bars, sparklines: sage ramp `#c3d6cd` → `#9fbdb0` → `#6f9a88`. Idle bars `#e4e4e3`.
- Firm monograms (`data.js` `tone`): muted mid-tones such as `#5f7487`, `#8a7560`, `#6f8060`, `#76688a`, `#8a6a74`, `#5f8578`, `#64808a`. White initials on top.

### Agent orb tones (`Ui.jsx` `ORB_TONES`, light → dark)

| # | Name | Light | Dark |
|---|---|---|---|
| 0 | Sage | `#9cc3b1` | `#4f7f6c` |
| 1 | Slate blue | `#a9c8de` | `#56809f` |
| 2 | Stone | `#c2bcb0` | `#77715f` |
| 3 | Teal | `#93c2b2` | `#447d6c` |
| 4 | Graphite | `#b4b4b1` | `#575754` |
| 5 | Pale blue | `#c4d9e8` | `#7a9dba` |

---

## 3. Typography

Fonts: `--rg-serif` = Libre Baskerville, Georgia, serif; `--rg-sans` = Inter, system-ui.

| Class | Font | Size / line | Weight | Use |
|---|---|---|---|---|
| `.rg-logo` | Serif | 27 / 37, −1.6px | 400 | ROGO wordmark |
| `.rg-h37` | Serif | 37 / 48 | 400 | Page titles (Agents, Team) |
| `.rg-h35` | Serif | 35 / 44 | 400 | Detail titles |
| `.rg-h23` | Serif | 23 / 32 | 400 | Section titles |
| `.rg-h21` | Serif | 21 / 29 | 400 | Card titles, dialogs |
| `.rg-num24` | Serif | 24 / 33, tabular | 400 | KPI numbers |
| `.rg-t14` | Sans | 14 / 20 | 600 | Row and card names |
| `.rg-t14r` | Sans | 14 / 20 | 400, mute | Body |
| `.rg-t13` | Sans | 13 / 18 | 400, mute | Secondary body, menus (500) |
| `.rg-t12` / `m` / `s` | Sans | 12 / 17 | 400 / 500 / 600 | Meta, labels |
| Pills, badges | Sans | 11 / 16 | 500 | Status, counts |

Sentence case everywhere. Numbers that update use `font-variant-numeric: tabular-nums`.

---

## 4. Space, size and radius

- **Spacing scale:** 2, 4, 8, 12, 16, 24, 28 px. Stack helpers: `.rg-col4`, `.rg-col8`, `.rg-col16`, `.rg-col24`.
- **Control heights:** 28 (chips, ideas), 32 (icon buttons, segmented), 36 (nav, search, menu items), 40 (primary choices).
- **Icon tiles:** 20 (stepper), 24 (markers, checkboxes), 32 (avatars, ⋯), 40 (agent orbs).

| Radius | Use |
|---|---|
| 2–4 px | Chart bars, pixel cells |
| 6–7 px | Badges, small tiles, nav |
| 8 px | Buttons, inputs, rows |
| 9–10 px | Menu items, segmented control, builder steps |
| 12 px | Cards, panels, toasts |
| 14 px | Popover menus |
| 99 px | Pills, chips |
| 50% | Avatars, dots, orbs |

---

## 5. Elevation: smooth shadow rings

Every layer ends in a 1px hairline ring (`--rg-ring: 0 0 0 1px rgba(0,0,0,.06)`), so edges stay crisp without a border, and there's no double edge where a border meets a shadow.

| Token | Use |
|---|---|
| `--ssr-xs` | Buttons, segmented pill, builder steps |
| `--ssr-sm` | Cards at rest |
| `--ssr-md` | Cards on hover, selects open |
| `--ssr-lg` | Menus, popovers, sheets |
| `--ssr-xl` | Dialogs |

Rule: a raised surface uses `border: 0` plus an `--ssr-*` shadow. Flat panels (KPIs, analysis box) use a `--rg-line` border with no shadow.

---

## 6. Motion

| Curve | Value | Use |
|---|---|---|
| Ease-out | `cubic-bezier(.2, .8, .2, 1)` | Rise-ins, expands, sheets, bars |
| Spring | `cubic-bezier(.3, 1.35, .5, 1)` | Menus popping in, chevrons, selects |
| Pop | `cubic-bezier(.3, 1.6, .5, 1)` | Pixel check-mark cells |

| Duration | Use |
|---|---|
| 120–150 ms | Hover, colour, press |
| 240–320 ms | Menus, submenus, dialogs |
| 400–500 ms | Disclosures, feed items, steps rising |
| 700–900 ms | Inbox arrivals, chart bars growing |
| 1.8–2 s loop | Live dot ping, live pulse |
| 14 s loop | Live agent orb streaks drifting |

Patterns:
- **Submenus (Reassign):** the tapped row glides up into the header and the list rides up with it while the menu height eases; reverses on Back. Opacity never changes.
- **Open message:** the detail content fades in over 200ms (`rg-fade`). No movement, no scale, no ghost card.
- **Spring menu:** ⋯ opens a popover that springs from its anchor; submenus slide in; Archive is red.
- **Disclosure:** height via `grid-template-rows: 0fr → 1fr`.
- **Progress:** fills by width only. No shimmer, no crawl.
- **Reduced motion:** loops and entrance animations switch off under `prefers-reduced-motion: reduce`.

---

## 7. Components

| Component | Where | Notes |
|---|---|---|
| Home dashboard | `HomeView` in `RogoAdapt.jsx` | Meadow photo hero (§9), KPI tiles, Needs you, Agents running, Team throughput, Live activity |
| Sidebar nav | `RogoAdapt.jsx` | 36px rows, count badge on the right, active row has a white fill |
| Inbox row | `.rg-row` | Firm monogram, title, meta, status pill; new rows slide in |
| Status pill | `.rg-pill`, `.rg-state` | 6px dot plus a label; Live dot pings |
| Card | `.rg-card` | 12px radius, `--ssr-sm`, 16px padding |
| Button | `.rg-btn` | Grey `#eeeeed` with `--ssr-xs`; primary is ink on white |
| Menu | `Menu` in `Ui.jsx` | Spring popover, submenus, Escape closes the innermost |
| Select | `Select` in `Ui.jsx` | Custom listbox; chevron springs 180° |
| Disclosure | `Disclosure` in `Ui.jsx` | Head row plus an animated body |
| Charts | `HBars`, `Columns` in `Ui.jsx` | Sage gradients, grow on mount |
| Segmented control | `.rg-seg` | Sliding white pill (Proven method / My own workflow, Map / People) |
| Workflow builder | `.rg-wf*` | Numbered editable steps, reorder and delete, dashed "add" row, idea chips |
| Agent orb | `Orb` in `Ui.jsx`, `.rg-orb-ico` | See §8 |
| Team map | `BubbleCloud.jsx` | Honeycomb of white spheres centred on "You", hairline links, fisheye scale |
| Person sheet | `.rg-sheet` | Side sheet with workload and firms |
| Toast | `.rg-toast` | Bottom right, 12px radius, `--ssr-lg` |
| Pixel loading bar | `PixelBar` in `PixelGrid.jsx`, `.rg-rbar*` | Pilot progress. A flat light-grey track (`#f3f3f2`, 10px radius) with the percentage on the right, filled with a 4-row field of flat green pixels at a range of brightness. The front glitches as it crawls (ragged edge, per-pixel flicker, rows slipping sideways); flagged samples show as pale gold pixels |
| Pixel loader | `PixelGrid.jsx` | 9×9 shaded cells; wave, check-mark and idle modes |

---

## 8. Agent orbs

Frosted glass spheres, after the orbs in the Figma reference (nodes 13:6 and 18:11).

Layers, from back to front:
1. **Body:** a radial gradient from the tone's light colour to its dark colour, lit from the top left, with a white highlight over it.
2. **Streaks (`<i>`):** soft white bands, blurred 2px, rotated by a per-agent angle. They carry their own `clip-path: circle(31.25%)` because Safari won't clip a blurred, animated child to its parent's rounded corners.
3. **Grain (`::after`):** SVG fractal noise, blended with soft-light at 80%.
4. **Shading:** inset shade at the bottom, inset light at the top, and a soft contact shadow below. No ring and no stroke.

Behaviour: live agents' streaks rotate once every 14 s; scheduled and paused agents are still. Each starter agent has a fixed `orb` tone in `data.js`; new agents get a tone hashed from their name.

---

## 9. Home hero

The first screen. A full-width card (18px radius, min 300px tall) with `public/rogo/meadow.webp` (sunlit grass) set as a `cover` background.

- **Shade:** a dark green gradient (`rgba(12,28,10,.66)` → transparent) on the shadowed left keeps the type readable; the sunlit right stays bright. On mobile the shade runs top to bottom.
- **Wind (three.js):** `MeadowCanvas.jsx` draws the photo on a WebGL quad. A fragment shader bends it with slow diagonal gusts, a gentle sway and fine flutter; sunlit grass moves about 3× more than shade, tips catch light as a gust passes, and the grass parts softly around the pointer. three.js loads lazily, rendering pauses off screen or in a background tab, and the CSS photo stays underneath as the fallback (no WebGL, reduced motion).
- **Light:** a soft radial glow, blended with soft-light, drifts across the grass every 14s (off under reduced motion).
- **Type:** date (12px, 72% white), serif greeting at 40/50 that follows the clock, one line of status.
- **Actions:** a white pill (Open inbox) and a frosted glass pill (New task).
- **Glass card:** "Adapt today" with runs, hours saved and methods reused. Green-tinted glass, `backdrop-filter: blur(20px) saturate(1.5)`, a 1px inner white ring, and a pinging lime dot.

## 10. Layout and breakpoints

- Full-screen app (`position: fixed; inset: 0`); the portfolio nav is hidden while it's open. Home is the first screen.
- Sidebar plus a main pane; detail views use a two-column grid.
- `≤ 1180px` (iPad): the sidebar collapses to a 64px icon rail; the hero's glass card drops under the greeting.
- `≤ 760px` (phone):
  - **Header:** ROGO on the left, a "New Task" pill on the right.
  - **Bottom tab bar:** Home, Inbox, Agents, Insights, Library, Team, each with an icon and label. The active tab gets a soft green pill that springs in; counts sit as green badges. The bar is frosted and respects the home-indicator safe area.
  - **Assignments:** opening one hides the tab bar, shows "← Inbox", and keeps the next action (Approve handoff, Run pilot…) pinned at the bottom under your thumb.
  - **Menus:** every ⋯ menu opens as a bottom sheet with a title and 50px rows (submenus slide within it); tap outside to close. It's mounted at the app root so no animated parent can trap it.
  - **Dialogs and sheets:** New task and the person sheet rise from the bottom with rounded top corners.
  - **Toasts:** appear under the header, clear of the tab bar.
  - **Fields:** 16px text so iOS doesn't zoom on focus.
  - Single column throughout; the Team map shrinks to 440px.

## 11. Accessibility

- Focus ring: 2px `--rg-ink` outline, 2px offset, keyboard only (`:focus-visible`).
- Menus and selects handle arrow keys, Enter and Escape.
- Decorative orbs and charts are `aria-hidden`; their values also appear as text.
- Status is never colour alone: every pill has a label.

---

## 12. Files

| File | Holds |
|---|---|
| `RogoAdapt.css` | Tokens and every style |
| `RogoAdapt.jsx` | App shell, views, state |
| `Ui.jsx` | Menu, Select, Disclosure, charts, icons, Orb |
| `TeamView.jsx` | Team screen, map nodes, person sheet |
| `BubbleCloud.jsx` | Honeycomb map interaction |
| `PixelGrid.jsx` | 9×9 loader |
| `data.js` | Fictional firms, team, agents, feed |

## Agents: Felix's ecosystem

- **Felix** (`Felix.jsx`) is the lead agent that oversees every other agent. He's a green glass orb with no rim, and a small black beret slanted about 32° over the top-right. Pure CSS plus one inline SVG. `live` adds a slow breathe; `beret={false}` for small inline uses (log, report).
- **Hero:** Felix's status note and four KPIs (runs today, clean runs, average run, need you) on the left; on the right, a map with Felix in the centre and every agent around him. Live links flow (dashed, moving), paused links go dotted and grey. Each finished run sends a dot from the agent into Felix: green when clean, amber when flagged or retried.
- **Selection** is quiet: no green. The picked orb lifts (scale 1.12) inside a soft white halo, its label goes ink on white, and its link turns a darker grey. Each orb is centred exactly on its link end; the label hangs below it.
- **Fleet:** every agent with the step it's on right now and a thin progress line, run count, state and actions.
- **Report:** the picked agent's summary in Felix's voice, its stats, runs this week and recent runs (clean / retried / flagged).
- **Felix's log:** one line per run Felix checks.

## Impact: on the Agents page

New information (Kestrel Packaging's Q3 earnings, fictional) enters as a signal on Felix's map. It sits in the gap between the first two agents, On load and on Replay, a pulse goes from the signal into Felix. Felix then sends pulses out to the agents it affects.

- Each decision belongs to the agent that owns the document:
  - Credit memo drafter → deal memo.
  - Covenant watcher → financing. It is paused, so Felix says he checked it himself.
  - Coverage digest → digest flag.
  - Board pack formatter → board pack pages.
- Comps refresher and Weekly macro brief appear under "Already handled".
- Agents with a pending decision get an amber badge on the map, a "Needs you" pill in Fleet, and a "Waiting on you" card in their report. The card has the same yes/no buttons.
- The hero note and the "Need you" KPI count the pending decisions. "Review decisions" scrolls to the briefing below Fleet and Report.
- The briefing shows: the headline, a 4-step chain (revenue → valuation → leverage → deal price), one open decision at a time (Before → After, why, what relied on the old number), then "Already handled". Each card names the raising agent; clicking the name selects that agent.
- Every answer collapses to a single row with Undo, writes a line to Felix's log, and shows a toast.
- Data and components are in `Impact.jsx`. There is no separate Impact tab.

## Agents: dashboard principles applied

- **Hierarchy:** the hero (Felix, KPIs, map) comes first, then Fleet and Report (so a click on the map lands on the agent right away), then the decisions briefing, then Felix's log. "Review decisions" in the hero jumps to the briefing.
- **Context on every KPI:**
  - Runs today vs yesterday (▲/▼ shown with the number, so it doesn't rely on colour).
  - Clean runs against a 98% target.
  - Avg run against each agent's usual pace.
  - Need you, with a breakdown.
  - Each KPI has a tooltip explaining it.
- **Progressive disclosure:**
  - One decision is open at a time. The others wait as one-line rows; tapping one opens it.
  - "Handled automatically" starts folded.
  - Felix's log shows 4 lines, with "Show more".
- **Consistency:** times are always written like "6:42 AM".
- **Accessibility:** the struck-through "Before" text is darker for contrast, map nodes have a 46px touch area, and state is always written out, never shown by colour alone.
- **Responsive:** on phones the Fleet runs count is hidden so agent names aren't cut off.
