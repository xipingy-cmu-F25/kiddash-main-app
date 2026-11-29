# Contributing to Kiddash

Several people (and AI agents) work on this repo from different machines. These rules keep the work mergeable and the app consistent.

## 1. Pick up work

1. Choose an unowned slice in [docs/roadmap.md](docs/roadmap.md). Put your name next to it in your first PR (or tell the team in chat first).
2. Read the slice's screens in [docs/product-spec.md](docs/product-spec.md) and open each Figma link.
3. If something is unclear or the Figma frame contradicts the docs, add it to [docs/open-questions.md](docs/open-questions.md) with a proposed default. Don't silently pick.

## 2. Branches and commits

- Branch from the latest `main`: `feat/<slice>-<short-name>` (e.g. `feat/T-C-scan-handoff`), `fix/<screen-id>-<what>`, `chore/<what>`, `docs/<what>`.
- Small commits with clear messages in the imperative: `T06: disable Confirm handoff until identity matched`.
- Rebase on `main` before opening a PR. Never force-push someone else's branch.

## 3. Pull requests

- One slice (or one shared change) per PR. Shared changes to `design/`, `src/components/`, `src/api/`, the router, or `kiddash-mock-backend/` go in their **own** PR so they can be reviewed quickly and merged before screens depend on them.
- PR title: `<slice>: <screens> <summary>`. Body: what changed, screen IDs + Figma links, screenshots at 402 × 874 (before/after for changes), how to test (scenario name from `/dev`), and any open question added.
- At least one review from another team member. The author merges after approval and green CI (squash merge).

## 4. Definition of Done

A PR is done when **all** of these hold:

- [ ] Matches its Figma frames at 402 × 874 and still works at 375 × 812 and 360px wide.
- [ ] Uses only tokens and shared components (no raw hex/px/shadows; no one-off buttons or cards).
- [ ] Copy matches the spec exactly.
- [ ] Data comes from `src/api/`; loading, empty, error and offline states are handled; screen updates live when the other role acts.
- [ ] Safety rules (product-spec §2) hold; nothing but `confirmHandoff` records a pickup.
- [ ] Accessibility checklist (design-system §10): keyboard, focus, labels, 48px targets, swipe alternatives, no color-only state.
- [ ] Tests: unit tests for logic/components; a Playwright test for any usability task the slice covers.
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, backend `npm test` and `npm run build` pass.
- [ ] Docs updated if behavior, routes, tokens or API changed.

## 5. Code conventions

- **Folders**
  ```
  design/                 tokens.css, tokens.ts (source of truth for values)
  src/
    api/                  client.ts, useApi.ts, types.ts (only place that touches the mock)
    components/           shared UI, one folder per component: Button/Button.tsx, Button.module.css, Button.test.tsx
    features/teacher/     screens grouped by slice: pickup/, respond/, scan/, map/, chat/, alerts/
    features/parent/      journey/, trip/, pass/, chat/, history/
    features/dev/         demo controls, components gallery
    app/                  router, AppShell, providers
    assets/               icons, brand, portraits
  kiddash-mock-backend/   mock backend (separate package, its own tests)
  ```
- Screen components are named with their ID: `T01PickupScreen`, `P08PassScreen`. Sub-states of one route are components in the same folder.
- Function components + hooks. No global state library; server state lives in the mock and is read via `useApi`. Local UI state with `useState`/`useReducer`; share across a flow with a small context in that feature folder.
- CSS Modules per component; class names in camelCase; only `var(--kd-*)` values. Use `rem` for type and spacing.
- Strings: keep user-facing copy in the screen file next to where it renders (no i18n for the MVP), copied from the spec.
- Format and dates through the backend `format.js` helpers (`formatTime`, `formatRelative`, `formatDayTime`).
- Tests next to the code (`*.test.tsx`); Playwright specs in `e2e/` named by task (`task02-handoff.spec.ts`).

## 6. Working with AI agents

Agents follow [CLAUDE.md](CLAUDE.md). Give an agent one slice at a time, point it at the slice in the roadmap, and review its PR like any other. Agents must not change shared code inside a feature PR.
