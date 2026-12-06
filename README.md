# Kiddash

Kiddash is a school pickup app with two sides:

- **Teachers** see who is still at school, who has arrived to collect a child, and who has been picked up. They scan a parent's pickup code to hand a child over safely.
- **Parents** tell the teacher they're at school, show their pickup code, message the teacher, and say when they're running late.

This repo is an adaptive mobile web MVP built from our Figma prototype. It runs entirely on a **mocked backend**: there is no real server, database or login. Everything you need to try it is below.

**Want to test it step by step?** Follow [USER_FLOW.md](USER_FLOW.md): every tap for the teacher and the parent, and what you should see after each one.

**Contents:** [1. Operation instructions](#1-operation-instructions) · [2. Technology stack](#2-technology-stack) · [3. Style guide](#3-style-guide) · [4. Limitations](#4-limitations) · [5. For contributors](#5-for-contributors) · [6. AI usage](#6-ai-usage)

---

## 1. Operation instructions

**Just want to look?** The app is deployed at **https://kiddash-main-app.vercel.app**, with nothing to install. Open it on a phone, or on a computer in the browser's phone view. The presentation slides, with the app embedded, are at https://kiddash-main-app.vercel.app/slides/index.html.

On the deployed site each device keeps its own data, so a teacher's phone and a parent's phone do not see each other. For the two-phone demo, run the app from a laptop as described below.

### 1.1 What you need

- **Node.js 22** and npm. Check with `node -v`; it should print `v22.x`.
  - With nvm: run `nvm install && nvm use` in the project folder (it reads `.nvmrc`).
  - With Homebrew on a Mac: `brew install node@22`. Homebrew doesn't put this version on your PATH, so add it and open a new terminal:
    ```bash
    echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc
    ```
    On an Intel Mac the path is `/usr/local/opt/node@22/bin`.
- **Git.**
- For the two-phone demo: a laptop and two phones **on the same Wi-Fi network**.

### 1.2 Install

```bash
git clone https://github.com/xipingy-cmu-F25/kiddash-main-app.git
cd kiddash-main-app
npm install
```

### 1.3 Pick how to run it

| Command             | Use it for                                     | Open                                                               |
| ------------------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| `npm run demo`      | **The official demo on two phones** (main way) | The `https://…:5173` **Network** address it prints, on both phones |
| `npm run dev`       | Quick look on one computer                     | http://localhost:5173                                              |
| `npm run dev:https` | Testing the camera scanner on one phone        | The `https://…:5173` **Network** address it prints                 |

Stop any of them with `Ctrl + C`.

Two things to get right before you judge the app:

- **On a computer, use the browser's inspector in phone view.** Kiddash is built for a phone and for fingers. In a normal desktop window the layout is too wide and the slide, swipe and wheel gestures don't behave like touch. Open the inspector (**Cmd + Option + I** on a Mac, **Ctrl + Shift + I** on Windows), turn on the device toolbar (**Cmd + Shift + M** / **Ctrl + Shift + M**), pick a phone size and reload.
- **A phone and a computer (or two phones) share data only through `npm run demo`.** Start it once on the computer, then open an address **it** prints on every device: `https://localhost:5173` on that computer, the **Network** address on phones and other computers on the same Wi-Fi. A page opened from `npm run dev`, or from a different run, keeps its own separate data.

### 1.4 Run the two-phone demo (`npm run demo`)

This is how we present Kiddash: one phone is the teacher and the other is a parent. A computer can stand in for either phone (open `https://localhost:5173` on it, in phone view). The laptop holds the one shared copy of the data, so whatever happens on one phone shows up on the other within a second.

1. On the laptop, run `npm run demo`. Leave it running.
2. It prints a **Network** address such as `https://192.168.1.20:5173`. Open that address on **both** phones.
3. The certificate is self-signed, so each phone shows a security warning the first time. Choose to continue (on iPhone: **Show Details → visit this website**).
4. On the start page:
   - Phone 1: choose **Teacher** (Ms. Chen) and press **Continue**.
   - Phone 2: choose **Parent**, pick a family (for example **David Han**) and press **Continue**. There are no passwords.
5. Open **`/dev`** (the **Demo director**) on either phone or on the laptop. Check that the chip says **Connected to the laptop**, then tap **Reset to the official demo**.
6. Follow the steps in [USER_FLOW.md](USER_FLOW.md) (what to tap and what you should see). The reasoning behind each step is in [docs/demo-scenario.md](docs/demo-scenario.md). The director has one button for each step that needs one: jump the clock to dismissal or 3:35 PM, add 5 minutes, or make a late parent "enter the school zone".

**A short version of the story:**

1. The teacher publishes today's dismissal update. Parents get a pop-up when they sign in.
2. Two parents send **Running late** updates. One gives a time (3:35 PM), and one isn't sure.
3. At dismissal, regular parents slide **I'm at school**. That puts them in the teacher's **Arrived** list and shows their pickup code. The teacher scans the code and confirms the handoff.
4. At 3:35 PM the late family's card **rings** on the teacher's phone (on screen only). The teacher swipes it: right for "I'm ready", left for "5 more minutes", which messages the parent.
5. The "not sure" parent enters the school zone and their card rings. They slide **I'm at school**, and the handoff finishes as usual.

**If the phones don't stay in sync:**

- Make sure you ran `npm run demo`, not `npm run dev`. On `/dev` the chip says **This browser only** when the demo server isn't in use.
- **Not connected to the laptop** means the phone can't reach the laptop. Check that both phones are on the same Wi-Fi and that `npm run demo` is still running. The phone keeps retrying on its own.
- Restarting `npm run demo` resets the demo data. Open phones pick up the new data automatically.

### 1.5 Pages worth knowing

| Page              | What it is                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `/`               | Start page: choose **Teacher** or a **Parent** account.                                                   |
| `/teacher`        | Teacher app. Tabs: **Map · Pickup · Chat · Alerts**.                                                      |
| `/parent`         | Parent app. Tabs: **Pickup · Chat**. The pickup code appears after **I'm at school**.                     |
| `/dev`            | **Demo director**: reset the demo, move the demo clock, trigger late pickups, and see the sync status.    |
| `/dev?tools=all`  | The older test controls: other scenarios, go offline, deny location, expire a pass, simulate a trip, etc. |
| `/dev/components` | Every shared UI component in each of its states.                                                          |

### 1.6 Testing the camera scanner on one phone

Browsers only allow the camera over HTTPS. Run `npm run dev:https` and open the printed **Network** address on a phone. Accept the certificate warning once. The teacher's scan screen also has a **Use demo code for Justin** button, so you can run the demo without pointing a camera at another phone (it works for Justin H. only, so sign the parent in as David Han).

### 1.7 If installing or starting fails

**"Cannot find native binding" or "Cannot find module @rolldown/binding-…" / "lightningcss-…":** npm skipped a package for your computer. This usually happens after copying `node_modules` from another machine or switching Node versions. Reinstall cleanly:

```bash
rm -rf node_modules
npm install
```

If it still fails, delete `package-lock.json` too and run `npm install` again. Don't commit the regenerated lockfile unless you meant to change dependencies.

**Wrong Node version:** run `node -v`. If it isn't 22, see [1.1](#11-what-you-need).

---

## 2. Technology stack

| Area                 | What we use                                                                                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language             | **TypeScript** (strict) for the app, plain **JavaScript** (ES modules) for the mock backend                                                                                     |
| UI                   | **React 19**, **React Router 7**                                                                                                                                                |
| Build and dev server | **Vite 8**, with `@vitejs/plugin-basic-ssl` for HTTPS on the local network                                                                                                      |
| Styling              | **CSS Modules** with design tokens (CSS custom properties in `design/tokens.css`). No CSS framework. Font: **Nunito Sans** (Fontsource)                                         |
| Layout               | Adaptive mobile web, designed at 402 × 874 (a phone held upright). The page never scrolls; only lists inside it do                                                              |
| QR codes             | `qrcode-generator` (draws the parent's pickup code), `qr-scanner` (reads it with the teacher's camera)                                                                          |
| Mock backend         | `kiddash-mock-backend/`: an in-browser API over a `localStorage` database, with realistic delays, errors and offline behaviour                                                  |
| Two-phone sync       | A small Node demo server inside Vite (`kiddash-mock-backend/server/demoSync.js`). Phones sync with `fetch` and **Server-Sent Events**                                           |
| Tests                | **Vitest** + **Testing Library** (unit and screen tests), **Playwright** (end-to-end tests on a phone-sized screen, including two phones at once), Node scripts for the backend |
| Code quality         | **ESLint**, **Prettier**, TypeScript type checks. GitHub Actions runs all checks on every pull request                                                                          |
| Design source        | **Figma** prototype (screens and wording) and the team style guide (component styling)                                                                                          |

---

## 3. Style guide

**Kiddash style guide: https://zexinlyu-cmu-f25.github.io/f26-fall-early-education-styleguide/#branding**

It defines our brand, colours, type and component styles. In this repo:

- The colours, spacing, radius and shadows from the style guide are design tokens in [`design/tokens.css`](design/tokens.css). Components use only these tokens, and a test fails if a stylesheet has a raw colour or pixel value.
- [docs/design-system.md](docs/design-system.md) maps each style-guide rule and Figma component to our React components.
- `/dev/components` shows every component built from it.

The screens and their wording come from the [Figma prototype](https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=13-4).

---

## 4. Limitations

Kiddash is a prototype for demonstrating the pickup flow. It is **not ready for a real school**.

### 4.1 Incomplete or simulated functionality

- **No real backend.** All data lives in the browser (`localStorage`). In the two-phone demo it lives in the laptop's memory and is **lost when `npm run demo` stops**. Nothing is saved to a server.
- **No real sign-in.** The start page lets anyone act as the teacher or any demo parent, with no password or account.
- **No push notifications.** The parent's "New from Ms. Chen" pop-up only shows when the app is open, after sign-in. A "ringing" late card is an on-screen bounce and glow only, with no sound. The only vibration is a short buzz on the teacher's phone when a code is scanned or a handoff is confirmed, and only on Android (iPhone browsers don't allow it).
- **No real location.** The school zone for "not sure" late parents is not a GPS geofence. The presenter fires it from the Demo director. The older "share my location on the way" trip screens use simulated movement and are not part of the demo path.
- **Simulated time.** The app runs on a demo clock that starts at 2:50 PM and can be jumped from `/dev`. It is not your phone's real time.
- **Simulated offline mode and errors.** "Offline", "location denied", "summary unavailable" and "code expired" are switches in `/dev?tools=all`. They aren't detected from the real device.
- **AI summary is canned.** The teacher's pickup summary is put together from the mock data by fixed rules. No AI model is called.
- **One school, one teacher, one class.** The teacher is always Ms. Chen on Grade 2. There is no class switcher, no admin or office view, and no way to add students, parents or approved pickup people.
- **No SMS or email.** Messages exist only inside the app.
- **English only**, and tested on phone-sized screens. Larger screens work but aren't designed for.
- **Some wording was guessed** where Figma didn't include it. Each guess is listed in [docs/open-questions.md](docs/open-questions.md) (Q14, Q17, and the Q19–Q29 notes).

### 4.2 Hard-coded data

All demo data is built in [`kiddash-mock-backend/src/seed.js`](kiddash-mock-backend/src/seed.js) and reset by **Reset to the official demo**:

- **School:** "Kiddash Demo School", pickup at the **North gate**, dismissal at **3:15 PM**.
- **Teacher:** Ms. Chen, Grade 2, with **20 students**. Their campus areas (Classrooms 7, Library 4, Playground 6, Gym 3) are fixed at the start.
- **Parent accounts** on the start page: **David Han, Jordan Kim, Alex Li, Raj Patel** (regular pickups), **Elena Rossi** (late at a set time) and **Claire Martin** (late, not sure when).
- **Pickup codes** are generated from the seed and are not secure. Anyone who sees a code could copy it.
- **Message templates** are fixed: the dismissal update, the teacher's preset replies, and the "5 more minutes" message.
- **People are made up.** Names are invented. Every portrait is an AI-generated face, not a real person: four come from our Figma file and the rest from Generated Photos, which allows non-commercial use with the credit shown on the start page (see [`public/portraits/README.md`](public/portraits/README.md)).

---

## 5. For contributors

Read [CLAUDE.md](CLAUDE.md) and [CONTRIBUTING.md](CONTRIBUTING.md) before changing code. The rest is in `docs/`:

- [docs/product-spec.md](docs/product-spec.md): screens, routes, copy and safety rules
- [docs/design-system.md](docs/design-system.md): tokens and components
- [docs/mock-api.md](docs/mock-api.md): how to read and change data
- [USER_FLOW.md](USER_FLOW.md): the step-by-step test script for the demo
- [docs/demo-scenario.md](docs/demo-scenario.md): the official two-phone demo and why each step is there
- [docs/roadmap.md](docs/roadmap.md): milestones
- [docs/open-questions.md](docs/open-questions.md): open decisions and the defaults in use

Run the checks before opening a pull request:

```bash
npm run lint && npm run format:check && npm run typecheck
npm test                         # unit and screen tests (Vitest)
npm run test:backend             # mock backend and two-phone sync tests
npm run build
npx playwright install chromium  # once
npm run test:e2e                 # end-to-end tests at 402 × 874
```

---

## 6. AI usage

We used **Claude Code** (Anthropic's coding assistant) while building Kiddash. A team member gave it instructions in a chat, mostly in Chinese; it read the repo, proposed changes and wrote code, and we reviewed the result in the running app before keeping it.

**The main prompts from each stage, translated into English, are in [docs/ai-usage.md](docs/ai-usage.md).** For each one it says what the AI did and whether we used, revised or ignored the output. It covers the sessions of one team member (Zexin), Nov 29 – Dec 6, 2026: about 100 prompts in all, with the short follow-ups left out and the AI's replies summarised.

### 6.1 What the team did, and where the AI came in

The product is ours. The AI came in after the design was settled, as a tool for building and polishing:

- **Done by the team, before and outside these sessions:** the interviews with school staff and parents and their synthesis, the product vision and use cases, the Figma prototype (every screen and its wording), the style guide, the safety rules in [docs/product-spec.md](docs/product-spec.md), the landing page and its analytics, and the heuristic evaluation.
- **Decided by the team in every session:** what to build, what a screen should feel like, and whether a result was good enough. Most changes started from a problem a team member found while using the app ("the teacher gets no alert on the map page", "this button looks like a pause button") or from a classmate's feedback.
- **Reviewed by the team:** every result was tried in the running app before it was kept. Of the AI's larger outputs, about half were revised or thrown away (see 6.3).

### 6.2 What we used it for

| Area              | What the AI produced                                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup             | Aligned one branch with the team's scaffold, merged teammates' work, fixed a failing CI format check                                                      |
| Shared components | `DurationPicker` (scroll-wheel time picker), `SlideToConfirm`, `Toast`, `ArrivalAlert`, badges on the bottom navigation, vibration on scan and handoff    |
| Consistency       | One term, "pickup code", in place of "pass" and "code"; honey yellow kept for the Scan action; avatars in arrival rows                                    |
| Portraits         | Found and added an AI-generated portrait for each of the 42 demo people                                                                                   |
| Documentation     | Parts of this README, [USER_FLOW.md](USER_FLOW.md), and the AI log                                                                                        |
| Presentation      | `scripts/add_live_demo_to_deck.py`, which embeds the live app in the slide deck; slides 1, 2, 3 and 9; national figures with their sources; speaker notes |
| Review            | Compared the app with Figma, listed UI and UX problems, checked the deck and this repo against the course rubric                                          |

### 6.3 Used, revised and ignored

**Used as produced:** the time picker and its reuse on every screen that picks a time, the arrival alert and navigation badges, the delivery toast, the "pickup code" wording, the map pin portrait, the live demo in the slide deck with its Reset and clock controls, `USER_FLOW.md`.

**Revised after our review:**

| AI output                                           | What we changed                                                                                                            |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| An atomic component structure proposed at the start | Replaced by the structure of a teammate's scaffold, so the whole team shares one layout                                    |
| Slide to confirm                                    | The first version looked like a pause button. Redesigned: the parent's portrait is the knob and the scene above follows it |
| First set of avatar photos                          | Replaced by one consistent set of AI-generated portraits                                                                   |
| Landing page analytics slide                        | Redesigned twice with us; a teammate then changed the chart and the target customer                                        |
| Title, problem and donation slides                  | Several rounds: fewer words, more illustrations, a bigger vision, impact for the donor                                     |
| Speaker notes                                       | Rewritten for the current app, then tightened; a teammate rewrote two slides' notes                                        |
| A "100 million families" figure we asked for        | No source has it. Replaced by sourced figures: 49 million students, 99,000 public schools                                  |

**Ignored or undone:**

| AI output                                              | Why                                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------------- |
| Merging the team's instruction documents into one file | A teammate had written them. Undone                                  |
| A feature branch the AI created without being asked    | We work on our own branches. Deleted, and the work moved back        |
| Illustrated (drawn) avatars                            | We wanted real-looking faces                                         |
| Swipe actions on the teacher's Arrived rows            | The original design, one Scan button, was clearer. Removed           |
| Rebuilding the app for Expo Go                         | Too much rework. We stayed with the web app                          |
| A Shark Tank style last slide (money for equity)       | The course asks for a donation, so the slide is about impact         |
| A backup slide in the deck                             | Not needed                                                           |
| Vision statements from the first round                 | None fit. We chose one from a second round, built on the word "dash" |

The AI did not decide product behaviour by itself: the safety rules, screens and wording come from our Figma prototype and [docs/product-spec.md](docs/product-spec.md).
