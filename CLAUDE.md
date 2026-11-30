# Kiddash — instructions for AI coding agents (and humans)

Kiddash is a school-dismissal pickup app with a **teacher** side and a **parent** side. This repo is an adaptive mobile web MVP built from a Figma prototype, running on a mocked backend. Several people on different machines build it in parallel, so consistency comes from following these docs, not from memory.

## Read before you write code

1. [docs/product-spec.md](docs/product-spec.md) — screens (with Figma links), routes, copy, safety rules.
2. [docs/design-system.md](docs/design-system.md) — visual rules and the component list.
3. [docs/mock-api.md](docs/mock-api.md) — how to get and change data.
4. [docs/roadmap.md](docs/roadmap.md) — which slice you are building and what “done” means.
5. [docs/open-questions.md](docs/open-questions.md) — unresolved conflicts and the defaults to use.
   - [docs/demo-scenario.md](docs/demo-scenario.md) — the official two-phone demo script (built).
6. [CONTRIBUTING.md](CONTRIBUTING.md) — branches, PRs, Definition of Done.

## Hard rules

- **Safety rules in product-spec §2 are non-negotiable.** Only `confirmHandoff` records a pickup. Never show approaching as arrived. Never compute counts in the UI.
- **Tokens only.** No raw hex, px spacing, radius or shadow in components. Use `var(--kd-*)` from `design/tokens.css`. Need a new value? Add a token in its own PR.
- **Reuse components** from `src/components/` (names match Figma). Don't create a one-off button, card or list row. If a shared component can't express the design, extend it (with a story on `/dev/components`) instead of forking it.
- **Data only through `src/api/`.** Never import `kiddash-mock-backend` from a screen, never read or write `localStorage` yourself (only the mock backend does, behind `src/api/`), always handle loading / empty / error / offline.
- **Copy comes from Figma** exactly as written in product-spec.md (curly quotes, “·”). Don't invent labels.
- **Stay in your slice.** Only edit routes/screens your roadmap slice owns. Changes to shared components, tokens, the API wrapper, routes or the mock backend go in a separate, small PR and need a reviewer.
- **Name things by screen ID**: `T01PickupScreen.tsx`, tests `T01.pickup.spec.ts`, branch `feat/T-A-pickup-board`, PR title `T-A: T01–T04 pickup board`.
- TypeScript strict; no `any` without a comment explaining why.
- Accessibility checklist (design-system §10) is part of done.

## Figma

File key `7rW83A3evUKDuRe08XmO6A`. Frame links are in product-spec.md. When using the Figma MCP, call `get_design_context` on the specific frame you are building, adapt its output to our components and tokens, and never paste generated Tailwind/absolute-positioned code. The free Figma seat has a low tool-call limit: fetch only the frames you need.

## Commands

```bash
nvm use             # Node 22 (.nvmrc)
npm install
npm run dev          # app at http://localhost:5173
npm run dev:https    # same, on your LAN over HTTPS, to test the camera on a phone
npm run demo         # two-phone demo: HTTPS on your LAN + one shared mock database on the laptop
npm run lint && npm run format:check && npm run typecheck && npm test
npm run test:backend # mock backend smoke test
npm run build
npx playwright install chromium   # once
npm run test:e2e     # Playwright smoke tests at 402 × 874
```

## Status

M0 (scaffold) is merged. M1 adds the shared pieces:

- `src/components/` — every shared component (import from `src/components/index.ts`); see them all at `/dev/components`.
- `src/app/RoleLayout.tsx` — teacher and parent layouts (header, bottom nav, Close × on focused flows). A screen renders only its content; use `PinnedAction` from `src/app/AppShell.tsx` for the main action and `useTeacherClass()` for the teacher's class (fixed to Grade 2: the demo has no class switcher). List and chat screens use `ScrollScreen` (fixed top and bottom, only the list scrolls; see design-system.md “Screen layout and scrolling”).
- `/` start page and `/dev` demo controls.
- A test fails if any `*.module.css` contains a raw hex colour or px value.

To build a screen, add it to the `screens` map in `src/app/router.tsx` for the routes your slice owns.

M2 (teacher screens, branch `feat/teacher-screens`) adds every teacher route under `src/features/teacher/` (`pickup/`, `respond/`, `scan/`, `map/`, `chat/`, `alerts/`), plus `shared/pickupFlash.ts` (T07 / T10 results passed to the Pickup tab as router state). Helpers both roles use live in `src/features/shared/`: `ApiContent` (loading / error / offline chip for a `useApi` result), `screen.module.css` (headings, cards, stacks), `people.ts`. New shared components: `IdentityPair`, `GuardianMatch` (swipe + buttons), `Scanner` (real camera via `qr-scanner`), `CampusMap` (illustrated campus with avatar huddles, design-system §4 “Campus map”), `DragSheet` (map sheet), `SummaryCard`. Copy that Figma didn't spell out is listed in docs/open-questions.md Q14.

M3 (parent screens, branch `feat/parent-screens`) adds every parent route under `src/features/parent/` (`journey/`, `trip/`, `pass/`, `chat/`, `late/`, `history/`, `shared/` with `ChildCard` and `parent.module.css`). The Pickup tab's words per stage are in `journey/journeyCopy.ts`. New shared components in the chunky style: `JourneyScene`, `OpenRow`, `PickupPass` (real QR via `qrcode-generator`). Figma's parent text layers are in docs/figma/parent-layer-text.md; guessed copy is Q17.

M4 official demo (branch `feat/demo-scenario`, docs/demo-scenario.md): `npm run demo` adds a demo server inside Vite (`kiddash-mock-backend/server/demoSync.js`) so two phones share one database (the store syncs with `fetch` + Server-Sent Events and re-applies a change on a version conflict). The app's default seed is `official-demo`; tests that need the old data reset to `teacher-start`. New: parent account picker on `/`, `checkIn` (“I’m at school”: the only way into Arrived and to the pickup code; the parent “My code” tab is gone), late pickup items that ring at their time or when the parent enters the school zone (`LateCard`, `RingingBanner`, on-screen bounce and glow only), split queues on T01, preset chips in T16, the sign-in pop-up on P01, the demo director on `/dev` (old controls at `/dev?tools=all`).
