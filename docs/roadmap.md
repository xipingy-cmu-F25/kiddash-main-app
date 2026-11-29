# Roadmap

Work is split into milestones. Milestone 0 and 1 are done first by one person because everything else depends on them. After that, the slices in Milestone 2 and 3 can be built **in parallel** by different people (or AI sessions) on different machines, because each owns its own routes and only shares the components and API from M0/M1.

Status legend: ☐ not started · ◐ in progress · ☑ done. Update the status and owner in your PR.

---

## M0 · Scaffold (one owner, blocks everything) ◐ (built on `chore/m0-scaffold`; CI goes green on the first PR)

Goal: an empty app that runs, with tooling everyone uses.

- Vite 8 + React 19 + TypeScript 6 (strict, `noUncheckedIndexedAccess`), npm, Node 22 LTS (`.nvmrc`). TypeScript stays on 6.0.x until typescript-eslint supports 7.
- React Router 7 (`react-router-dom`) with the route map from [product-spec.md §3.3](./product-spec.md#33-route-map) as placeholder pages titled with their screen IDs. The table lives in `src/app/routes.ts`; slices swap in screens in `src/app/router.tsx`.
- Styling: plain CSS + CSS Modules, `design/tokens.css` imported once in `src/main.tsx`. No Tailwind, no CSS-in-JS, no UI kit.
- Nunito Sans self-hosted via `@fontsource/nunito-sans` (400/600/700).
- `src/api/client.ts`, `src/api/useApi.ts`, `src/api/types.ts`, `kiddash-mock-backend/src/index.d.ts` as described in [mock-api.md §2](./mock-api.md#2-wiring).
- Quality gates: ESLint + Prettier, `tsc --noEmit`, Vitest + React Testing Library, Playwright (one smoke test), GitHub Actions CI running lint, typecheck, unit tests, `kiddash-mock-backend` `npm test`, and build.
- Scripts: `dev`, `dev:https` (LAN + self-signed HTTPS so phone cameras work), `build`, `preview`, `lint`, `format`, `format:check`, `typecheck`, `test`, `test:backend`, `test:e2e`.
- Deploy preview: GitHub Pages or Vercel (decide in PR; see open question Q7).

**Done when:** `npm run dev` shows the start page placeholder, every route renders its placeholder, CI is green.

## M1 · App shell and design system (one owner, blocks screens) ◐ Zexin

Goal: every shared piece from [design-system.md §6](./design-system.md#6-components), so screen builders only compose.

- `AppShell` (header + content + bottom nav + safe areas, 402px column on wide screens), `AppHeader`, `TeacherNav`, `ParentNav`.
- `Button` (all variants and states), `CountTile`, `SearchField`, `Chip`, `Avatar`, `ListRow` (4 variants), `AttentionCard`, `Notice`, `MessageBubble`, `Composer`, `BottomSheet` (with scrim + focus trap), `Skeleton`, `Icon` + the 13 icons + brand mark.
- Start page `/` (demo sign-in with Teacher / Parent variations, product-spec §3.1) and “Sign out” back to it.
- `/dev` panel with all `api.dev` controls and scenario reset.
- A `/dev/components` page showing every component in every state (our living style guide; used for visual review).
- Unit tests for component states and accessibility (role, label, `aria-pressed`, `aria-current`).

**Status (Zexin, 29 Nov):** built: `AppShell`, `AppHeader`, `TeacherNav`, `ParentNav`, `Button`, `CountTile`, `SearchField`, `Chip`, `Avatar`, `ListRow`, `AttentionCard`, `Notice`, `MessageBubble`, `BottomSheet`, `Skeleton`, `Icon`, plus the screen-level components the slices below needed; start page `/`, `/dev`, `/dev/components` (added to `src/app/routes.ts`). Open: `Composer` and `RouteCard` (not built), the four Figma portraits (initials are used), the brand mark as a separate component, unit tests for every component (6 component test files so far), `SearchField` clear (×) button.

**Done when:** the components page matches the Figma component library ([F(402-226)](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=402-226)) by eye, and the a11y checklist in design-system.md §10 passes for each component.

---

## M2 · Teacher slices (parallel after M1)

| Slice | Screens | Routes | Depends on | Status / owner |
|---|---|---|---|---|
| **T-A Pickup board** | T01, T02, T03, T04, T21, E05, teacher receipt | `/teacher`, `/arrivals`, `/remaining`, `/history` | M1 | ◐ Zexin · open: teacher receipt; T01 search and message cards wait on T-D / T-E (Q15) |
| **T-B Arrival replies** | T19, T19a, T20, T09, T10 | sheet on `/teacher`, `/teacher/respond/:id/wait` | T-A (cards) | ◐ Zexin · built, needs Figma review |
| **T-C Scan & handoff** | T05 (real camera + QR decode), T05a/b/c, T06, T07, T08, E02, E03, E04, E06 | `/teacher/scan` | M1 | ◐ Zexin · open: real camera + QR decode, E02; manual code entry and demo pass work |
| **T-D Find a student** | T11, T12, T13, T14, E01, area panels | `/teacher/map`, `/teacher/students/:id` | M1 | ☐ |
| **T-E Messages & summary** | T15, T16, T17, T18, T22, T23, T24, E09 | `/teacher/chat/*` | M1 | ☐ |
| **T-F Alerts** | Alerts | `/teacher/alerts` | M1 | ☐ |

Acceptance (each slice): every listed screen matches its Figma frame at 402px; all copy from the spec; loading / empty / error states; live updates from the parent tab; Playwright test for the slice's usability task(s) (Tasks 1–6).

## M3 · Parent slices (parallel after M1)

| Slice | Screens | Routes | Depends on | Status / owner |
|---|---|---|---|---|
| **P-A Pickup journey** | P01, P03–P07, P04a, P04b, P09, P11, P12, P16, `JourneyScene`, `OpenRow` | `/parent` | M1 | ◐ Zexin · built; `JourneyScene` is the web guide's simplified scene, not the Figma route drawing |
| **P-B Trip setup & options** | P02, permission prompt, P10, P13, P14, P15 | `/parent/trip/*` | P-A | ◐ Zexin · open: demo permission prompt, “Location settings” |
| **P-C Pickup pass** | P08, P25, P27/E07 | `/parent/pass` | M1 | ◐ Zexin · open: real QR from `qrPayload` (the pass shows the code as text) |
| **P-D Messages & late update** | P17, P18, P19, P20, P21, P22, P26/E10 | `/parent/chat/*`, `/parent/late` | M1 | ◐ Zexin · late update (P20–P22, P26) built; chat (P17–P19) not started |
| **P-E History & receipt** | P23, P24/E08 | `/parent/history/*` | M1 | ☐ |

Acceptance: same as M2, covering usability Tasks 7–10.

## M4 · Integration and polish ☐

- Two-tab end-to-end demo script (Playwright, two pages): parent starts trip → approach → teacher Ready → parent arrives → scan → confirm → both sides update. Repeat for Wait, mismatch, offline, expired pass.
- All 10 usability tasks pass from a reset scenario ([product-spec.md §7](./product-spec.md#7-usability-test-coverage-figma-evaluation-f29-781)).
- Real-device scan test: parent P08 on one phone, teacher T05 on another, over HTTPS.
- Accessibility pass (axe in Playwright, keyboard-only run, 200% zoom, reduced motion).
- Visual review against Figma for every screen at 402 × 874 and at 375 × 812.
- Deployed demo URL.

## Later (not MVP)

Real backend/auth, push notifications, real AI summary, tablet/desktop layouts, multiple schools, translations.
