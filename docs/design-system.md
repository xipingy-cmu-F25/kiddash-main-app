# Kiddash design system

This is the rulebook for how Kiddash looks and behaves. Every screen, whoever builds it, must follow it so the app feels like one product. Raw values live only in [`design/tokens.css`](../design/tokens.css) (and its TypeScript mirror [`design/tokens.ts`](../design/tokens.ts)).

**Sources, in priority order**

1. Figma file, page **02 · Style guide & components** ([open](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=13-3)), style guide v1.0, 16 Nov 2026. Wins for **screen content, copy, layout and flows**.
2. Web style guide v1.3, 23 Nov 2026 ([open](https://zexinlyu-cmu-f25.github.io/f26-fall-early-education-styleguide/)), and its `kiddash.css`. Wins for **component CSS details** (shadows, states, class anatomy) where Figma is silent, because it is newer.
3. Where the two disagree, the resolution is written in this doc and the item is listed in [open-questions.md](./open-questions.md) for Xiping to confirm.

Rule: if you need a value that is not a token, stop and add the token (with a source) in a separate PR. Never hardcode a hex, px spacing or shadow in a component.

---

## 1. Principles

These come straight from the Figma style guide and decide most arguments.

- **See what matters.** Show unresolved pickup work first. Keep the full roster and completed pickups one tap away.
- **Know the next step.** One clear primary action per state. Labels describe outcomes: “Confirm handoff”, “Send update”.
- **Keep context.** Pickup opens a dedicated scanner; Close returns to the same list position. Messages stay attached to a student. Map results keep the search.
- **Never encode state by color alone.** Use a number + label, a status word, and an icon where helpful.
- **Safety over speed.** Approaching ≠ arrived. A scan ≠ authorization. A matched identity ≠ a handoff. Only **Confirm handoff** records a pickup.

## 2. Color

### Palette

| Token | Hex | Role |
|---|---|---|
| `--kd-ink` | `#3E322A` | Primary text, icons, labels on every colored surface |
| `--kd-cocoa` | `#6B5A4C` | Secondary text (6.58:1 on white) |
| `--kd-white` | `#FFFFFF` | Background of **all** phone screens |
| `--kd-clay` | `#DE7462` | Primary/decision button surface. Ink label must be **20px bold** (4.00:1) |
| `--kd-honey` | `#F6C35A` | **Scan pickup code** button; waiting / “please wait” accent |
| `--kd-sage` | `#5F7F68` | Large accents, progress, swipe-right “Match”. Never small text (4.45:1) |
| `--kd-blush` | `#F79A8B` | Attention count, exception surfaces, attention chip |
| `--kd-mist` | `#E2EADE` | Remaining count, positive notices, outgoing message, selected nav glyph, secondary button |
| `--kd-sky` | `#DCE7E5` | Informational / AI summary surface, info chip |
| `--kd-line` | `#D8CFC0` | Borders, separators |
| `--kd-neutral-50` | `#F7F7F6` | Utility surface, incoming message, open rows |
| `--kd-neutral-100` | `#ECECEB` | Picked-up count, disabled controls |
| `--kd-paper`, `--kd-cream` | `#FBF5EA`, `#FFFBF4` | Reference only. **Not** a screen background. Cream is allowed for the approaching-response card and warning notice (per `kiddash.css`). |

### Contrast rules

- Normal text ≥ 4.5:1, large text ≥ 3:1. Ink on white 12.39:1, ink on mist 10.07:1.
- Text on clay: only the 20px bold button label.
- Sage is decorative on white. Do not use sage for body or caption text.

### Count model colors

| Count | Surface | Meaning |
|---|---|---|
| Attention | blush | Unresolved items. A **subset of Remaining**. |
| Picked up | neutral-100 | Confirmed handoffs recorded today. |
| Remaining | mist | All children still in school’s care. |

Invariant: **Picked up + Remaining = class size** (12 + 8 = 20). Never add Attention again.

## 3. Typography

Nunito Sans, weights 400 / 600 / 700. Self-host it (for example `@fontsource/nunito-sans`) so the app works offline in demos. Use `rem` so browser text size is respected.

| Style | Size / line | Weight | Use |
|---|---|---|---|
| caption | 12 / 16 | 400 | Metadata, timestamps, nav labels, count labels |
| label | 12 / 16 | 700 | Chips, small emphasis, section eyebrows (“PARENT APPROACHING”) |
| body | 16 / 24 | 400 | Messages, descriptions |
| strong | 16 / 24 | 700 | Names, list titles |
| button | 20 / 28 | 700 | Main buttons (compact: 16/24 700) |
| title | 24 / 32 | 700 | Section headings |
| heading | 28 / 36 | 700 | Screen headings (“Time for pickup.”) |
| display | 32 / 40 | 700 | Page-level emphasis |
| count | 48 / 56 | 700 | Count numerals |

Body copy stays 16/24. Use 12px only for secondary metadata. Let text wrap at large text sizes. **Never truncate a child’s or guardian’s name.**

## 4. Layout

Reference canvas is **402 × 874** logical px (every Figma frame).

| Region | Height | Notes |
|---|---|---|
| Status / safe area | 48 | On the web use `env(safe-area-inset-top)`; don't draw a fake status bar |
| App header | 52 | Brand mark + “kiddash” on the left; role/class control on the right |
| Content | flexible (674 in Figma) | Scrolls. 24px side margins → 354px content width |
| Bottom nav | 100 incl. home indicator | `min-height: 5rem` + `env(safe-area-inset-bottom)` |

- Spacing: 4px scale only (`--kd-space-*`). 4–8 related items, 12–16 inside components, 24–32 between sections.
- Phone grid: 4 columns, 12px gutters, 24px margins (16/8 below 360px).
- **Adaptive web:** under 768px the app fills the viewport. At 768px and up, center a single 402px-wide app column (`max-width: var(--kd-screen-max)`) on a neutral-50 page background. We do **not** design tablet/desktop layouts for the MVP.
- Main controls 56px high; compact controls 48px; every touch target ≥ 48 × 48.
- Primary actions sit at the bottom of the content area, full width (354px).

### Screen layout and scrolling (Xiping, M2 review)

- **The page itself never scrolls** (no document scroll, rubber-band bounce or pull-to-refresh) on any screen. `global.css` locks `html`/`body` (`overflow: hidden`, `overscroll-behavior: none`, body `position: fixed`), and `lockViewport()` in `src/app/viewport.ts` (called in `main.tsx`) sizes the app to the visible viewport (`--kd-app-height`, falling back to `100dvh`) and scrolls the document back to the top if iOS moves it when an input gets focus. Only regions inside the app scroll: the shell's content, a ScrollScreen list, or `#root` on the start and dev pages. Never add `overflow` to `html`/`body` or make a screen taller than the shell.
- The header and bottom nav stay put.
- **List screens** use `ScrollScreen` from `src/app/AppShell.tsx`: `top` (back link, title, search, count tiles) and `bottom` (the main action) are fixed, and only the list in between scrolls. Never show “latest N” with a “View earlier” link; show the whole list.
- **The Map tab** (T11–T13) is a fixed stage: search on top, the illustrated `CampusMap` fills the rest, and a `DragSheet` docks over it (see “Campus map” below). Nothing scrolls except the sheet's content.
- **Chat screens** use `ScrollScreen` with `stickToBottom` and a `Composer` in `bottom`. The keyboard pushes the composer and messages up; the bottom nav hides while a text field has the keyboard (`html[data-keyboard]`). `index.html` sets `interactive-widget=resizes-content` for Android.

### Parent journey (M3)

The parent side uses the same chunky, Duolingo-like style as the campus map where it helps: the `JourneyScene` hero, `OpenRow` main actions and the `PickupPass` card (bold ink outline, `--kd-lip` bottom edge, flat token colours). Lists, notices and chat stay flat like the teacher side.

- **Pickup tab** (`/parent`): heading + subtitle → `JourneyScene` → context lines → teacher reply bubble (when there is one); the main `OpenRow` and the two links under it are pinned at the bottom (`PinnedAction`).
- **Scene**: sky, sun and clouds, sage hill, mist ground, a paper road with an ink edge from a small house (left) to the campus-map North gate landmark (right). The parent's avatar sits in a honey pin and slides along the road between states (`--kd-camera-time`, spring ease; none under reduced motion). The scene never shows the child's on-campus location.
- **Pass**: the QR is real and is what the teacher's scanner (T05) reads, so a phone-to-phone demo works.
- **Chat** (P18/P19): same iMessage layout as the teacher (`ScrollScreen` + `stickToBottom`). The class announcement is read-only: its bottom bar is an `OpenRow` “Reply to Ms. Chen” to the private thread.

### Campus map (Xiping, M2 review)

Prototype: [Kiddash Map Prototype](https://claude.ai/artifact/CDu9f4CHWKsbGXAP2hWznj). Xiping picked “avatar huddles + Find” with chunky, Duolingo-like landmarks (our own drawings, token colours only).

- **Landmarks** (`src/components/CampusMap/landmarks.tsx`): one inline SVG per area and the gate. Bold ink outline (3.25 units), round corners, flat colour blocks, and a darker 4-unit lip under each block (`Block`: the same shape again, shifted down, with an ink 22% overlay). Never import third-party art.
- **Campus**: mist lawn with a white/line border, paper walkways (`--kd-walk-width` / `--kd-walk-edge`) joining every area to the gate, sage trees. Where each location sits is the `PLACES` table in `CampusMap.tsx` (percent boxes); a real school gets its own table.
- **Labels**: white pill with `--kd-outline-bold` ink border and a `--kd-lip` ink bottom edge, count in an ink circle. In focus the label turns honey. The sheet's area chips use the same chunky style.
- **Huddles**: up to three `Avatar size="small"` per area with a `--kd-avatar-ring` white ring, then “+N”. A report `STALE_REPORT_MINUTES` (10) or more old fades to `--kd-stale-opacity`; a honey ring means the family is at the gate. Huddles are per area, never positions inside a room.
- **Focus**: picking an area, the gate or a student pans the camera (`--kd-camera-time`) so the target sits above the half sheet, dims the other areas, and lights a honey dotted route to the gate.
- **Find** (T13): three honey ripples on the student, then a pin pops up with name and report time; a status line repeats it for screen readers. **No match** (E01): the areas shrug.
- **Live**: a new staff report (`reportLocation`, or `/dev` “Noah reported in Library”) hops the avatar to its new area and bumps both counts.
- **Full-screen map (Xiping)**: on load the campus fills the whole Map page; only a small “Grade 2 · Last reports at 3:14 PM” label floats on it (the “Where’s everyone?” heading and the “8 students on campus…” line are for screen readers). There is no list until something is picked.
- **DragSheet**: pops up (slides in) only when an area or the gate is tapped, or a search / suggestion is used: half (47%, `SHEET_HALF_RATIO`) or full. It closes with its ×, a swipe down past half, a tap on the lawn, or Escape, and focus goes back to what opened it. The sheet is a region named by its heading and holds the full list for that pick, so the map is never the only way in.
- Reduced motion: no ripples, hop, bump, shrug, glow or marching route; the camera jumps.

## 5. Elevation and touch

Only controls get depth. Content and navigation stay flat.

| Token | Use |
|---|---|
| `--kd-raised` | Main buttons, count tiles |
| `--kd-raised-small` | Search pill, outline buttons, icon buttons, open rows |
| `--kd-pressed` | Pressed state: inset shadow + `translateY(4px)`, 120ms |
| `--kd-selected` | Selected count tile (filter active) |
| `--kd-floating` | Bottom sheets / modals |

List rows, messages, attention cards and bottom nav: **no shadow** (attention card uses a 1px line border).

## 6. Components

Build each once under `src/components/` and reuse. Names match the Figma component names so designers and developers talk about the same thing. Figma node links point to the main component.

| Component | Figma | Variants / props | Key rules |
|---|---|---|---|
| `Button` | [Button](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-72), [Button / Scan](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1201) | `variant`: `primary` (clay: the main commit button of a task, e.g. Confirm handoff, Send update; at most one per screen), `scan` (honey: **only** Scan pickup code), `secondary` (mist), `outline` (white + line border), `plain` (underlined text). `size`: `main` 56 / `compact` 48. `state`: default, pressed, disabled, loading. Optional leading icon. | Pill radius. Label 20/28 bold (compact 16/24). Disabled: neutral-100, cocoa label, no shadow; explain why nearby. Loading: “Checking…”/“Saving…” + spinner, `aria-busy`, blocks double submit. |
| `SmallButton` | [Soft](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1205) / [Outline](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1209) / [Plain](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1213) | = `Button size="compact"` with `secondary` / `outline` / `plain` | Secondary actions under a primary button (“Back to pickup”, “Write a different reply”). |
| `CountTile` | [Attention](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1229), [Picked up](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1245), [Remaining](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1261) | `kind`, `count`, `selected` | 3 across, 12px gap, 112px tall, radius 24. 48px numeral + 12px label. It is a button (`aria-pressed`) that opens/filters its list. No decorative arrows. |
| `SearchField` | [Search](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-158) | default, focused, filled (with clear ×), disabled | 56px pill, raised-small, visible label (can be visually hidden), 3px ink focus ring. Same component on Pickup, roster, map, history, messages. |
| `Chip` | [Chip / *](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-183) | `subtle`, `successSoft`, `attention`, `warning`, `info` | 12/16 text, radius 16. Labels, not buttons. Always a written status (“Pass expired”, “Already recorded”). |
| `AttentionCard` | [Arrived](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-193), [Message](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-202) | `kind`: arrived, approaching, message | Whole card is one button. Avatar 40 + name + status line + quoted message + “Reply →” cue. 1px line border, radius 24, 16 padding, no shadow. Message wraps fully. |
| `ListRow` | [Default](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-211), [Arrival](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-218), [History](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-225), [Compact](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=23-230) | default (roster: avatar, name, “Location · status”, ›), arrival (order number, name, guardian · time, ›), history (avatar, name, “Relation · Guardian · time”, ✓), compact | Min height 56 (80 in Figma for 2-line rows). Line separator. Roster sorted A–Z; arrival list sorted by check-in time. |
| `Avatar` | [Photo / Initials](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=17-242) | photo or initials | 40px circle, mist background with ink initials when no photo. Always next to visible name text. |
| `Notice` | “Notice / …” frames in screens | default (mist + sage left bar), warning (cream + clay bar), info (sky) | Title 16 bold + body 16. Used for “what happens next” explanations on every recovery state. |
| `TeacherNav` | [Teacher nav](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-265) | selected: Map, Pickup, Chat, Alerts | Fixed order **Map · Pickup · Chat · Alerts**. Selected = mist glyph background + bold label, `aria-current="page"`. Optional `badges`: a count on tabs that aren't open (Pickup = attention count, Chat = unread conversations, both from the API), read out as “Pickup, 2 need attention”. |
| `ParentNav` | [Parent nav](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-364) | selected: Pickup, Chat, My code | Fixed order **Pickup · Chat**. Figma's “My code” tab is not built (removed 2026-11-30: the code shows after “I’m at school”). Same selected treatment. |
| `ArrivalAlert` (`src/features/teacher/shared/`) | not in Figma (Q30) | one alert above the teacher nav | Shown on every teacher tab except the Pickup board when a family starts approaching or checks in. Blush surface, child avatar, T19 headline (“Justin’s dad is here.”), “Reply →” opens the T19 sheet, × dismisses. `role="status"`. Dismissing never clears the item from Needs attention. |
| `AppHeader` | “App header” in every screen | teacher (“TEACHER” menu + “Demo” badge), parent (“PARENT” label) | Brand mark + “kiddash” wordmark left. |
| `Scanner` | [Ready](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-448), [Captured](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=43-958) | ready, captured, invalid | Ink surface, honey scan window, radius 24. “Align the pickup code here.” Live rear-camera video fills the window; camera on only while open; stops after a read. |
| `GuardianMatch` | [Guardian match](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=43-557) | default, swipeRight (sage, “Match”), swipeLeft (clay, “Check”), matched (mist, “Identity checked”) | Child + approved guardian side by side. Swipe **and** visible buttons “← Doesn’t match” / “Matches →”. Never records pickup. |
| `ApproachingResponse` | [Approaching response](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=43-497) | prompt (cream), ready (mist), wait (honey) | Bottom sheet over Pickup with 28% scrim. Buttons “← Wait” / “Ready →”. “Your reply goes straight to David.” |
| `MessageBubble` | [Incoming](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-772) / [Outgoing](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-775) | incoming (neutral-50), outgoing (mist), failed | Max width 85%, radius 16, 16 padding. Sender · time above (12/16). Failed shows “Not sent” + retry. |
| `SummaryCard` | in T16/T17 | — | Sky surface, radius 24. “AI summary” label. Each item links to its source message (“Source: Elena · 3:01 PM →”). Footer: “AI summaries never change pickup authorization.” |
| `CampusMap` | [Overview](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=17-246) / [Selected](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=17-269) | overview, area/gate in focus, found student | Redesigned in M2 review (§4 “Campus map”): chunky landmarks, avatar huddles, walkways to the gate. The screen must always say in text who reported and when, and “Not a live GPS location”. |
| `JourneyScene` | [Journey / Shared scene](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=93-1154) | start, moving, near, atGate, complete, manual | Parent Pickup tab hero. Chunky card (see “Parent journey” in §4): caption (title + subtitle, or big ETA minutes while sharing) + status chip, then home → road → North gate with the parent's avatar pin. Illustrative progress, not a live map. Manual = greyed pin on a dashed road; complete = parent + child together at the gate. |
| `OpenRow` | [Journey action / Open row](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=199-1270) | default, pressed, loading, disabled | 72px row, white, radius 24, chunky: `--kd-outline-bold` ink border + `--kd-lip` ink bottom edge (pressed sinks by the lip). Optional leading icon badge, title + subtitle, honey round arrow. Whole row is the button, or a link with `to`. The parent's main action on each screen. |
| `ArrivalStatus` | [Arrival status / Off](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=79-1130) | off, sharing, manual | Small row stating whether location sharing is on. |
| `PickupPass` | [QR / Demo pickup pass](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-452) | active, expired | Honey chunky card: a **real, scannable QR** of `qrPayload` (drawn as SVG with `qrcode-generator`, ink on white), the pass code for typing in, and a white panel with guardian + “✓ On Justin’s approved pickup list”. Expired fades the QR; the screen says why. P25 (unavailable) is a screen state, not a pass. |
| `RouteCard` | [Route / North gate](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=17-293) | preview, active | Destination-only map before consent. |

Icons: 24px frame, consistent stroke, from the Figma icon set ([Icon / *](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=14-5)): Scan, Map, Pickup, Chat, Alerts, Search, Arrow, Back, Check, Close, Pin, History, QR. The web guide hosts the same set as SVGs under `assets/icon-*.svg`; put them in `src/assets/icons/` and render with one `Icon name="scan"` component. Brand: `Brand / Mark` + “kiddash” wordmark ([official logo](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=402-1285)); keep the logo’s 2048:636 ratio, never stretch, shadow or recreate it in a font, min width 128px.

Photos: the four Figma portraits (Justin, Sofia, Noah, David) are fictional AI-generated assets. Everyone else uses initials avatars.

Built in M2 under `src/components/`: `IdentityPair`, `GuardianMatch`, `Scanner` (+ `useQrCamera`), `CampusMap` (illustrated campus, see §4 “Campus map”), `DragSheet`, `SummaryCard`. `Avatar` has `size="small" | "large"`. `ApproachingResponse` is the T19 sheet in `src/features/teacher/respond/` (BottomSheet + cream / mist / honey panels).

Also shared (M1): `IconButton` (48px round, required `label`), `TextLink`, `Logo`, `MenuButton` (header menus), `SegmentedControl` (start page role switch, radio group), `SlideToConfirm` (OpenRow's chunky look with the knob on the left, for an action one stray tap must not trigger: slide to the end only, a tap shows how; `role="slider"`, Right arrow / End from the keyboard; used for “I’m at school”), `Toast` (a `role="status"` line above the composer that leaves after 3.5 s, only for news the screen already shows), `haptic()` (a buzz on scan and handoff where the browser has vibration), `DurationPicker` (hours + minutes scroll wheels on T09; the one way to choose a length of time; its sibling `TimePicker` picks a clock time in 5-minute steps on the same wheels, used on P20; each wheel is a spinbutton: swipe, tap a row, or arrow keys), `Composer` (one-line message bar, Send inside the pill, Enter sends), `BottomSheet` (native modal dialog, 28% scrim, scrim tap does nothing), `Skeleton`, `Spinner`, `VisuallyHidden`. Live gallery: `/dev/components`.

## 7. States every screen must handle

| State | Pattern |
|---|---|
| Loading (first load) | Skeleton placeholders in the shape of the content. Never a blank screen. |
| Loading (action) | Button loading state; disable duplicate submits. |
| Empty | Friendly line + next step (“You’re all caught up.” / “No pickup has been recorded today.”). |
| Error | What happened + what to do next. Keep the user’s input/draft. No codes, no blame. See product spec for exact copy (E01–E10, P25, P26). |
| Offline | Chip “Offline · Last sync 3:14 PM” and a Notice. Safety-critical actions are blocked, not queued. |

## 8. Content rules

- Actions: outcome verbs. “Confirm handoff”, “Send update”, “Show pickup pass”. Never “Done”/“OK” before a release.
- Status: say who knows what. “Ms. Chen received your update.” Never claim a child is released when only a code was scanned.
- Errors: what happened + next step. “Your update didn’t send. Your draft is saved. Check your connection, then try again.”
- Names: children shown as first name + last initial (“Justin H.”); guardians full name + relation (“David Han · Dad”).
- Times: “3:15 PM” format; relative for under an hour (“2 min ago”, “Just now”). Use the helpers in the mock backend’s `format.js`.
- Copy in the Figma frames is the source of truth. Copy it exactly, including curly quotes (’ “ ”) and the middle dot (·).

## 9. Motion

| Interaction | Duration |
|---|---|
| Press feedback | 120ms (inset shadow, 4px down) |
| Handoff / state feedback | 180ms |
| Card entrance, scan expansion | 240ms, 16px lift |
| Map camera pan (`--kd-camera-time`) | 600ms |
| Map hop, pin pop, count bump (`--kd-ease-spring`) | 420–820ms |

Respect `prefers-reduced-motion`: state changes become immediate; keep focus and context. Motion never hides an error or reorders the queue unexpectedly.

## 10. Accessibility checklist (Definition of Done for any UI PR)

- Touch targets ≥ 48 × 48; visible labels on all controls.
- Visible keyboard focus (3px ink outline, 4px offset) and predictable focus return when sheets/scanner close.
- Color is never the only signal.
- Every swipe has tap/keyboard buttons.
- Announce scan success, failed verification and handoff completion with an `aria-live="polite"` region.
- Bottom nav is a named `<nav>` with `aria-current="page"`.
- Text wraps at 200% zoom; names are never truncated.
- Safe-area insets on header and nav; `forced-colors` keeps control borders.
