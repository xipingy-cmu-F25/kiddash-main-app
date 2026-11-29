# Kiddash

Kiddash is a school pickup app with a **teacher** side and a **parent** side. It's an adaptive mobile web MVP (React + TypeScript + Vite), built from the Figma prototype on a mocked backend, so you don't need a server or an account.

## 1. Prerequisites

- **Node 22** (see `.nvmrc`) and npm. Check with `node -v`.
  - With nvm: `nvm install && nvm use`.
  - With Homebrew on a Mac: `brew install node@22`. Homebrew doesn't link this version, so add it to your PATH, then open a new terminal:
    ```bash
    echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc
    ```
    (On an Intel Mac the path is `/usr/local/opt/node@22/bin`.)
- Git.

## 2. Install

```bash
git clone https://github.com/xipingy-cmu-F25/kiddash-main-app.git
cd kiddash-main-app
npm install
```

**If `npm run dev` fails with “Cannot find native binding” or “Cannot find module @rolldown/binding-…” / “lightningcss-…”:** npm skipped a platform-specific package. This usually happens when `node_modules` came from another machine or OS, or after switching Node versions. Reinstall it clean:

```bash
rm -rf node_modules
npm install
```

If it still fails, delete `package-lock.json` as well and run `npm install` again. Don't commit the regenerated lockfile unless you meant to change dependencies.

## 3. Run it

```bash
npm run dev        # http://localhost:5173
```

Then open these pages:

| Page              | What it is                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `/`               | Start page. Pick **Teacher** (Ms. Chen) or **Parent** (David Han) and press **Continue**. No password.                          |
| `/teacher`        | Teacher app: Map · Pickup · Chat · Alerts                                                                                       |
| `/parent`         | Parent app: Pickup · Chat · My code                                                                                             |
| `/dev`            | **Demo controls**: reset to a scenario, go offline, deny location, simulate a parent approaching, expire a pass, move the clock |
| `/dev/components` | Every shared UI component in every state                                                                                        |

**Try both sides at once:** open the teacher in one tab and the parent in another. They share the same mock data, so an action on one side shows up on the other right away. Use **Demo controls → Scenario** to start over.

Screens that aren't built yet show a placeholder with their screen ID and Figma link.

### On a phone (needed for the camera scanner)

Browsers only allow the camera on HTTPS, so use:

```bash
npm run dev:https
```

Open the **Network** address it prints (e.g. `https://192.168.1.20:5173`) on a phone on the same Wi-Fi. The certificate is self-signed, so accept the browser's warning once.

## 4. Test

```bash
npm run lint && npm run format:check && npm run typecheck
npm test                         # unit tests (Vitest)
npm run test:backend             # mock backend smoke test
npm run build
npx playwright install chromium  # once
npm run test:e2e                 # Playwright tests at 402 × 874
```

CI runs all of these on every pull request.

## 5. Before you build a feature

Read [CLAUDE.md](CLAUDE.md) and [CONTRIBUTING.md](CONTRIBUTING.md) first. Everything else is in `docs/`:

- [docs/product-spec.md](docs/product-spec.md): screens, routes, copy, safety rules
- [docs/design-system.md](docs/design-system.md): tokens and components
- [docs/mock-api.md](docs/mock-api.md): how to read and change data
- [docs/roadmap.md](docs/roadmap.md): milestones and slices to pick up
- [docs/open-questions.md](docs/open-questions.md): open decisions and the defaults in use
