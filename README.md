# Kiddash

School-dismissal pickup app with a teacher side and a parent side. An adaptive mobile web MVP (React + TypeScript) built from the Figma prototype, running on a mocked backend.

Start with [CLAUDE.md](CLAUDE.md) and [CONTRIBUTING.md](CONTRIBUTING.md). The specs are in [docs/](docs/).

```sh
nvm use            # Node 22 (.nvmrc)
npm install
npm run dev        # http://localhost:5173
```

All commands are listed in [CLAUDE.md](CLAUDE.md#commands). To run the Playwright tests with a browser you already have, set `PW_CHROMIUM_PATH` to its executable.

## Where things are

```
design/                 tokens.css, tokens.ts: the only place raw values live
src/
  api/                  client.ts (the only import of the mock), useApi.ts, types.ts, errorMessage.ts
  app/                  routes.ts (route map), router.tsx (which screen each route renders), placeholders
  components/           shared UI, one folder per component with a CSS Module
  features/start/       start page (demo sign-in)
  features/teacher/     pickup/ (T01–T04, T21), respond/ (T19, T20, T09, T10), scan/ (T05–T08)
  features/parent/      journey/ (P01–P12, P16), trip/ (P02, P10, P13–P15), pass/ (P08), late/ (P20–P22, P26)
  features/dev/         /dev demo controls, /dev/components gallery
e2e/                    Playwright specs, one per usability task
kiddash-mock-backend/   mock backend (separate package)
```

## Try it

- `/` signs in as Ms. Chen or David Han (no password; fictional data).
- Open `/teacher` and `/parent` in two tabs. They share the mock database, so each side updates when the other acts.
- `/dev` resets the scenario, goes offline, denies location, simulates an approach and expires a pass.
- `/dev/components` shows every shared component in every state.

[docs/roadmap.md](docs/roadmap.md) lists what is built and what is still open.
