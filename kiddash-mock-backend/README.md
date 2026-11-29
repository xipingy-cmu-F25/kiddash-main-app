# Kiddash mock backend

A fake backend for the Kiddash prototype. There's no server and no database: all data lives in one `localStorage` key (`kiddash:mock-db`) in the browser. Every call is `async` and waits about 250 ms, so screens behave as if they call a real API. Later you can swap `src/api.js` for real `fetch()` calls and keep the same function names.

The seed data matches the Figma file: Grade 2 with Ms. Chen, Justin H. and David Han, 12 picked up, 8 remaining, 3 families at the North gate, Sofia running 20 minutes late, Noah's blue coat, and the 3:12–3:15 PM times. All people and the school are fictional.

## Files

| File | What it is |
|---|---|
| `src/seed.js` | Seed data and named **scenarios** (starting points that match specific Figma frames) |
| `src/store.js` | Saves to `localStorage`, syncs between tabs, falls back to memory if storage is blocked |
| `src/api.js` | The fake API: `teacher`, `parent`, `dev` |
| `src/format.js` | `formatTime` ("3:15 PM"), `formatRelative` ("2 min ago"), `formatDayTime` |
| `demo.html` | Debug console for clicking through both sides |
| `test/smoke.mjs` | `npm test` runs the full teacher and parent flows and checks the numbers |

## Use it

```js
import { createKiddashApi } from './kiddash-mock/src/index.js';

const api = createKiddashApi(); // teacher = Ms. Chen, parent = David Han
const board = await api.teacher.getPickupBoard();
// board.counts → { attention: 2, pickedUp: 12, remaining: 8 }

const unsubscribe = api.subscribe(() => rerender()); // fires on any change, including from another tab
```

It's plain ES modules with no dependencies, so it works in React, Vue, Svelte or plain HTML. Serve the folder over HTTP (for example `npx serve` or `python3 -m http.server`), because browsers block ES modules on `file://`.

**Teacher and parent in two tabs:** open the teacher screens in one tab and the parent screens in another. Both read the same `localStorage`, and `subscribe` fires when the other tab changes something. A parent tapping "I'm at the North gate" shows up on the teacher's board right away.

## Screen → API map

### Teacher (`api.teacher`)

| Screen | Call |
|---|---|
| T01 / T19 / T19a / E05 Pickup | `getPickupBoard(classId?)` → `counts`, `attention[]` (cards with `kind`, `label`, `detail`, `quote`), `arrivalQueue[]`, `nextInQueue` |
| T02 Arrival order | `getArrivalQueue()` |
| T03 Still at school | `getRemainingStudents()` (each row has `statusLine`, e.g. "Playground · Parent here") |
| T12 / E01 Search | `searchStudents(query)` (empty `results` = "No matches") |
| T14 Student details | `getStudent(studentId)` |
| T04 + T21 History | `getPickupHistory({ limit: 4 })`, then `{ offset: 4 }` for "View earlier 8 pickups" |
| T11 / T13 Map | `getCampusMap()`, `reportLocation(studentId, locationId)` |
| T15 Messages | `getConversations()` |
| T16 / T18 / T22–T24 Chat | `getConversation(id)` (also marks it read, which clears the "New message" card), `sendMessage(id, text)` |
| T19 → T20 Ready | `replyToArrival(studentId, { type: 'ready' })` |
| T09 → T10 Wait | `replyToArrival(studentId, { type: 'wait', minutes: 5 })` |
| T17 / E09 AI summary | `getPickupSummary()` (built only from real messages; about 1.2 s; throws `SUMMARY_UNAVAILABLE` when turned off) |
| T05 → T05a Scan | `scanPass(codeOrQr)` → `result`: `verified` / `expired` (E03) / `already_picked_up` (E06) / `invalid` |
| T05b / T05c → T08 Match | `confirmIdentity(verificationId, true \| false)` |
| T06 → T07 Handoff | `confirmHandoff(verificationId)` → new `counts`, `nextInQueue` |
| Alerts tab | `getAlerts()` |

### Parent (`api.parent`)

| Screen | Call |
|---|---|
| Pickup tab (all states) | `getToday()` → `stage` tells you which screen to show (see below) |
| P02 → P03 / P11 Start | `startTrip(undefined, { mode: 'sharing' \| 'manual' })` (sharing throws `LOCATION_DENIED` → P10) |
| P11 → P12 Manual | `sendOnMyWay(tripId)` |
| P03/P04/P12 → P05 Arrived | `markArrived(tripId)` |
| P15/P16 End trip | `endTrip(tripId)` |
| P08 / P25 / P27 Pass | `getPass()` (`status`: `active` / `expired`; `qrPayload` for the QR code), `refreshPass()` |
| P10/P20 → P21/P22 Late | `sendLateUpdate(undefined, 20)` ("I'll be 20 minutes late today. I expect to arrive at 3:35 PM.") |
| P26 / E10 Not sent | Rejects with `MESSAGE_NOT_SENT`; the draft is in `err.details.message`. Retry with `retryMessage(id)` |
| P12/P17–P19 Messages | `getConversations()`, `getConversation(id)`, `sendMessage(id, text)` |
| P23 History | `getPickupHistory()` → `today[]`, `earlier[]` |
| P24 / E08 Receipt | `getReceipt(pickupId)` |

**`getToday().stage` → screen:**

| `stage` | Screen |
|---|---|
| `not_started` | P01 |
| `manual_ready` | P11 |
| `on_the_way` | P03 (sharing) or P12 (manual) |
| `approaching` | P04; P04a if `teacherReply.type === 'wait'`; P04b if `'ready'` |
| `arrived` | P05; P06 if `'wait'`; P07 if `'ready'` |
| `picked_up` | P09 |
| `trip_ended` | P16 |

### Errors

Every failure rejects with an `ApiError` that has a `code`:

| Code | Screen |
|---|---|
| `OFFLINE` | E04 (`details.lastSyncLabel` gives "Last sync 3:14 PM") |
| `LOCATION_DENIED` | P10 |
| `MESSAGE_NOT_SENT` | P26, E10 |
| `ALREADY_PICKED_UP` | E06 |
| `SUMMARY_UNAVAILABLE` | E09 |
| `INVALID_STATE` | — |
| `NOT_FOUND` | — |

The camera permission screen (E02) is handled in the browser, not by this backend.

## Dev controls (`api.dev`)

These run instantly, with no delay and no offline check. You can hook them to a hidden debug menu.

- `reset(scenario)`: start over from a scenario.
  - `teacher-start` (default; matches T01)
  - `parent-start` (P01; Justin's trip not started)
  - `parent-approaching` (T19)
  - `all-caught-up` (E05)
  - `justin-picked-up` (T07 / P09)
- `setOffline(true)`, `setLatency(ms)`, `setLocationPermission('denied')`, `setSummaryAvailable(false)`
- `simulateApproach(studentId, 2)`: a sharing trip gets close (P04 / T19). There's no real GPS.
- `expirePass(studentId)`: shows E03 for the teacher and E07 for the parent.
- `passCodeFor(studentId)`: the code the teacher's scanner would read.
- `advanceClock(minutes)`

The demo clock starts at **3:14 PM** whenever you reset, and then moves with real time.

In the browser console, the debug page exposes the API as `window.kiddash`. To wipe everything, run `localStorage.removeItem('kiddash:mock-db')`.
