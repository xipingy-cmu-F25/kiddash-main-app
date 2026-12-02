# Mock API contract

The app has no server. All data comes from the mock backend already in this repo, [`kiddash-mock-backend/`](../kiddash-mock-backend/): plain ES modules, a `localStorage` database (`kiddash:mock-db`), ~250 ms fake latency, and seed data that matches the Figma frames. **This doc is the only documentation for the mock backend**: what it contains (§7), the call list per screen (§3), and the rules for using it from the React app, so every feature talks to data the same way.

## 1. Rules

1. **Screens never import the backend directly.** Import only from `src/api/` (the client wrapper below). This is the one place we will later swap for real `fetch()` calls.
2. **App code (`src/`) never reads or writes `localStorage` itself.** The mock backend stores its database in `localStorage` (key `kiddash:mock-db`) and is the only code allowed to touch it. Screens get and change data only through `api.*` calls, so swapping the mock for a real server later changes no screen. (Small per-tab UI preferences, like the last chosen role, use `sessionStorage` through `src/app/session.ts`.)
3. **Never compute business state in the UI.** Counts, attention items, queue order, status lines, labels like “2 min ago” and parent `stage` come from the API. The UI only formats what is missing (use the backend's `format.js` helpers).
4. **Every call is async and can fail.** Handle loading, success and the `ApiError` codes in §5 on every screen.
5. **Live updates:** subscribe once per screen and refetch on change. This is how teacher and parent tabs stay in sync.
6. **Changing the backend** (new call, new field, seed change) is its own PR that also updates this doc and `npm test` in `kiddash-mock-backend/`. Keep function names stable; add, don't rename.

## 2. Wiring

```ts
// src/api/client.ts — the only file that imports the mock
import { createKiddashApi, ApiError } from '../../kiddash-mock-backend/src/index.js';
export { ApiError };
export const api = createKiddashApi(); // teacher = Ms. Chen (staff_chen), parent = David Han (g_david_han)
export type KiddashApi = ReturnType<typeof createKiddashApi>;
```

```ts
// src/api/useApi.ts — standard data hook every screen uses
// const { data, error, loading, reload } = useApi(() => api.teacher.getPickupBoard(), []);
// - calls the loader on mount and whenever deps change
// - re-runs on api.subscribe(...) (any change, including from another tab)
// - keeps the previous data while refetching (no flicker to skeleton)
// - exposes error as ApiError (check error.code)
```

Mutations: call the API function directly in the event handler, put the button into loading state, catch `ApiError`, then navigate. Don't optimistically edit local copies of server data; the subscription refetch updates the screen.

The backend is plain JS. Add `src/api/types.ts` with the TypeScript types in §4 and a `kiddash-mock-backend/src/index.d.ts` declaration so calls are typed. If a field you need isn't typed yet, add it to `types.ts` after checking `api.js`.

## 3. Calls by screen

### Teacher — `api.teacher`

| Screen | Call | Returns (key fields) |
|---|---|---|
| T01, T19, T19a, T07, E05 | `getPickupBoard(classId = 'cls_g2')` | `counts {attention, pickedUp, remaining}`, `attention[]: AttentionItem`, `arrivalQueue[]`, `atGateCount`, `nextInQueue`, `lastSyncAt` |
| T02 | `getArrivalQueue(classId?)` | `gate`, `families[]: QueueEntry` |
| T03 | `getRemainingStudents(classId?)` | `StudentView[]` (alphabetical, `statusLine`) |
| T12, E01 | `searchStudents(query, { includePickedUp? })` | `{ query, total, results: StudentView[] }`; empty = E01 |
| T14 | `getStudent(studentId)` | `student, guardians[], pickupToday, plan, trip, pickup, conversationId` |
| T04, T21 | `getPickupHistory({ query?, offset?, limit? })` | `{ total, offset, records: PickupView[] }` |
| Teacher receipt | `getPickupRecord(pickupId)` | `PickupView` |
| T11, T13 | `getCampusMap(classId?)` | `areas[] {id,name,count,students}`, `total`, `atGateCount`, `gate {id,name,families[]}` (families = arrival queue entries), `lastReportLabel`. Every `student.location` has `ageMinutes` (demo clock). |
| (staff update) | `reportLocation(studentId, locationId)` | `StudentView` |
| T15 | `getConversations()` | `atAGlance {changeCount, sinceLabel}`, `classes[]`, `pickupConversations[]` |
| T16, T18, T22–T24 | `getConversation(id, { markAsRead = true })` | `ConversationView` with `messages[]`, `plan` |
| composer | `sendMessage(conversationId, text)` | `MessageView` |
| T19 → T20 / T09 → T10 | `replyToArrival(studentId, { type: 'ready' } \| { type: 'wait', minutes, text? })` | `{ trip, message, notified }` |
| T17, E09 | `getPickupSummary(classId?)` (~1.2 s) | `{ updatedLabel, items[] {title, detail, source{label, conversationId, messageId}}, disclaimer }` |
| T05 | `scanPass(codeOrQr)` | `{ result: 'verified' \| 'expired' \| 'already_picked_up' \| 'invalid' \| 'not_approved', verificationId?, student, guardian, pickup? }` |
| T05a → T06 / T08 | `confirmIdentity(verificationId, matches: boolean)` | matched → `{status:'matched'}`; mismatch → `{status:'mismatch', office, guidance}` |
| T06 → T07 | `confirmHandoff(verificationId)` | `{ pickup, counts, nextInQueue, locationSharingEnded }` |
| Alerts | `getAlerts(classId?)` | `{ attention[], events[] }` |
| T01 queues | `getPickupBoard()` also returns `queues: { notArrived[], arrived[], pickedUp[] }`, `counts.notArrived / arrived`, `ringing`, `dismissalUpdate` | Not arrived + Arrived + Picked up = class size |
| Every tab · banner | `getRinging(classId?)` | `{ count, banner, items[] }` (one merged line) |
| Late card · swipe | `lateReady(studentId)` / `lateSnooze(studentId, 5)` | right: no parent message; left: parent told, rings again in 5 min |
| T16 / T18 chips | `getConversation(id).presets` | `{ mode: 'fill' \| 'send', label, replies[] }` and `late` (the open late item) |
| header | `me()` | staff + `classes[]` (not shown: the demo has no class switcher, the app uses `cls_g2`) |

### Parent — `api.parent`

| Screen | Call | Returns (key fields) |
|---|---|---|
| Pickup tab (all states) | `getToday(studentId?)` | `stage`, `student`, `teacher`, `plan`, `trip`, `teacherReply`, `latestTeacherMessage`, `pickup`, `locationPermission`, `conversationId` |
| P02 → P03 / P11 | `startTrip(undefined, { mode: 'sharing' \| 'manual' })` | `TripView` (throws `LOCATION_DENIED` → P10) |
| P11 → P12 | `sendOnMyWay(tripId)` | `TripView` |
| P03/P04/P12 → P05 | `markArrived(tripId)` | `TripView` |
| P15 → P16 | `endTrip(tripId)` | `TripView` |
| P08, P25 | `getPass(studentId?)` | `{ code, qrPayload, status: 'active' \| 'expired', expiresAt, gate, student, guardian }`. Fails with `NOT_CHECKED_IN` until the parent taps “I’m at school” (`checkIn`). |
| P27 / E07 | `refreshPass(studentId?)` | same as `getPass` |
| P20 → P21/P22 | `sendLateUpdate(undefined, option)` — `option`: minutes, `{ expectedAt }` (Other time) or `{ unsure: true }` (needs location, else `LOCATION_DENIED`) | `MessageView` (throws `MESSAGE_NOT_SENT` → P26). Creates the teacher's late pickup item. |
| Pickup tab · I’m at school | `checkIn(studentId?)` | `TripView` (`mode: 'checkin'`, joins Arrived, no attention card) |
| Pickup tab · pop-up | `getNewAnnouncement()` / `dismissAnnouncement(messageId)` | newest unread class message or `null`; “Later” hides it until the next sign-in on this phone |
| P26 / E10 | `retryMessage(messageId)` | `MessageView` |
| P17 | `getConversations()` | `{ classes[], private[] }` |
| P18, P19 | `getConversation(id)` / `sendMessage(id, text)` | class conversations reject parent sends with `INVALID_STATE` |
| P23 | `getPickupHistory(studentId?)` | `{ today[], earlier[] }` |
| P24 / E08 | `getReceipt(pickupId)` | `PickupView` + `locationSharingEnded` |

`getToday().late` is the open late update (`trigger`, `expectedLabel`), and `latestTeacherMessage` then includes replies to it.

### Demo accounts (per phone) — `api`

`accounts()` lists the demo families for the start page; `signInAs(guardianId)` makes this phone act as that parent (kept in `sessionStorage`, not in the shared data); `signedInGuardian()`; `ready` resolves once the phone has synced with the demo server.

`getToday().stage` → screen mapping is in [product-spec.md §5.1](./product-spec.md#51-pickup-tab--parent).

### Dev controls — `api.dev` (sync, no latency, never offline)

`setClock('15:14')` (demo director jumps), `enterSchoolZone(studentId)` (step 8, default Oliver; rings the late card only, no Arrived), `reset(scenario)`, `scenarios()`, `setOffline(bool)`, `setLatency(ms)`, `setLocationPermission('granted' \| 'denied')`, `setSummaryAvailable(bool)`, `advanceClock(minutes)`, `simulateApproach(studentId, eta)`, `moveStudent(studentId, locationId)` (staff report in another area, default Noah → Library), `expirePass(studentId)`, `passCodeFor(studentId)`, `state()`, `now()`.

Scenarios: `official-demo` (the two-phone demo, step 1 at 2:50 PM; the app's default), `teacher-start` (T01, the backend's default), `parent-start` (P01), `parent-approaching` (T19), `all-caught-up` (E05), `justin-picked-up` (T07 / P09).

Only `/dev` and test code may call `api.dev`, plus the scanner's demo-mode “Use demo pass” button (`passCodeFor`).

## 4. Core types (put in `src/api/types.ts`)

```ts
export type StudentStatus = 'at_school' | 'picked_up';
export type TripMode = 'sharing' | 'manual';
export type TripStage = 'planned' | 'on_the_way' | 'approaching' | 'arrived';
export type ParentStage = 'not_started' | 'manual_ready' | 'on_the_way' | 'approaching' | 'arrived' | 'picked_up' | 'trip_ended';
export type TeacherReply = { type: 'ready' | 'wait'; minutes: number | null; at: string } | null;

export interface LocationView { id: string; name: string; withStaff: string | null; text: string; reportedBy: string; reportedAt: string; reportedLabel: string }
export interface StudentView {
  id: string; firstName: string; lastName: string; displayName: string; // "Justin H."
  initials: string; avatarUrl: string | null; classId: string; className: string;
  status: StudentStatus; location: LocationView | null; statusLine: string; // "Playground · Parent here"
}
export interface GuardianView { id: string; name: string; firstName: string; initials: string; relation: string; avatarUrl: string | null; approved?: boolean; label: string }
export interface TripView {
  id: string; studentId: string; mode: TripMode; status: 'active' | 'ended' | 'completed'; stage: TripStage;
  etaMinutes: number | null; sharingLocation: boolean; startedAt: string; arrivedAt: string | null; endedAt: string | null;
  arrivedLabel: string; teacherReply: TeacherReply; guardian: GuardianView;
}
export interface AttentionItem {
  kind: 'arrived' | 'approaching' | 'message'; at: string;
  label: string; detail: string | null; quote: string | null; // "Dad arrived · Just now" / "At the North gate · 3:12 PM"
  student: StudentView; guardian: GuardianView | null; conversationId?: string; tripId: string | null; canReplyReady: boolean;
}
export interface QueueEntry { position: number; tripId: string; student: StudentView; guardian: GuardianView; arrivedAt: string; timeLabel: string; waitingSince: string }
export interface Counts { attention: number; pickedUp: number; remaining: number }
export interface PickupView {
  id: string; at: string; timeLabel: string; dayTimeLabel: string; student: StudentView; guardian: GuardianView;
  confirmedBy: string; gate: string; identityCheck: string; line: string; // "Mom · Vivian Lee · 3:11 PM"
}
export interface PlanView { gate: string; scheduledAt: string; scheduledLabel: string; expectedAt: string | null; expectedLabel: string; note: string | null; statusText: string }
export interface MessageView {
  id: string; conversationId: string; text: string; kind: 'text' | 'arrival' | 'teacher_reply'; status: 'delivered' | 'failed';
  senderId: string; senderName: string; mine: boolean; sentAt: string; timeLabel: string; relativeLabel: string;
  readAt: string | null; pickupChange: { type: 'late'; minutes: number; expectedAt: string } | { type: 'note'; title: string; detail: string } | null;
}
export interface ConversationView {
  id: string; type: 'class' | 'private'; title: string; classId: string; student: StudentView | null; guardians: GuardianView[];
  familyCount?: number; subtitle: string; unread: number; lastMessage: MessageView | null; plan: PlanView | null; messages?: MessageView[];
}
```

## 5. Errors

Every failure rejects with `ApiError { code, message, details }`. Handle by `code`, never by message text.

| Code | Where | UI |
|---|---|---|
| `OFFLINE` | any call while offline | Teacher safety flows → E04 (“Offline · Last sync {details.lastSyncLabel}”). Read screens: keep last data + offline chip. |
| `LOCATION_DENIED` | `startTrip` sharing | P10 |
| `MESSAGE_NOT_SENT` | `sendMessage`, `sendLateUpdate`, `retryMessage` | P26 / E10. The failed draft is in `details.message`; show it with retry. |
| `ALREADY_PICKED_UP` | `confirmHandoff`, `startTrip` | E06 (teacher) / P09 (parent) |
| `SUMMARY_UNAVAILABLE` | `getPickupSummary` | E09 with original messages + retry |
| `NOT_CHECKED_IN` | `getPass`, `refreshPass` | P08 shows “It shows when you’re at school.” with an **I’m at school** row |
| `INVALID_STATE` | wrong-order action; `sendLateUpdate` with a time not after the usual pickup or already past (`details.reason: 'late_time'`) | Inline notice; refetch; never crash |
| `NOT_FOUND` | bad id | Inline “We couldn’t find that” + back link |

Camera permission (E02) is a browser concern, not an API error: map `NotAllowedError` / `NotFoundError` from `getUserMedia` to E02.

## 6. Known gaps (add to the backend when the screen needs it)

- No message search API (T15 “Search messages”). Filter the `getConversations()` result client-side for the MVP.
- No teacher class-switch persistence; pass `classId` explicitly from the header state.
- The school office (name, phone) is only returned by `confirmIdentity` on a mismatch, so E04 can't offer “Call school office” while offline (open-questions Q15).
- No pass-load failure simulation for P25 other than `OFFLINE`. Use `setOffline(true)` to demo P25.
- Demo time in Figma P09/P24 says 3:24 PM while T07 says 3:15 PM. The app shows whatever the API returns (clock-driven).

## 7. Inside `kiddash-mock-backend/`

No server and no database: all data lives in one `localStorage` key, `kiddash:mock-db`. If storage is blocked (private mode, Node), it falls back to memory. Plain ES modules with no dependencies.

| File | What it is |
|---|---|
| `src/index.js` | Entry point: `createKiddashApi`, `ApiError`, `SCENARIOS`, `buildSeed`, `STORAGE_KEY`, format helpers |
| `src/api.js` | The fake API: `teacher`, `parent`, `dev`, `subscribe`, `now` |
| `src/seed.js` | Seed data and named scenarios that match specific Figma frames |
| `src/store.js` | Saves to `localStorage`, syncs between tabs via the `storage` event |
| `src/format.js` | `formatTime` (“3:15 PM”), `formatRelative` (“2 min ago”), `formatDayTime` |
| `demo.html` | Debug console for clicking through both roles; exposes the API as `window.kiddash` |
| `test/smoke.mjs` | `npm test` runs the full teacher and parent flows and checks the numbers |

- **Seed data** matches Figma: Grade 2 with Ms. Chen (20 children), Justin H. and David Han, 12 picked up and 8 remaining, 3 families at the North gate (Justin 3:12, Noah 3:13, Emma 3:14 PM), Sofia's mom 20 minutes late, Noah's blue coat. All people and the school are fictional. Everyone has an `avatarUrl` served from the app's `public/portraits/`: Justin, Sofia, Noah and David use the four fictional Figma photos (`/portraits/<name>.jpg`), and every other student, guardian and Ms. Chen an AI-generated face from Generated Photos (`/portraits/<id>.jpg`; non-commercial use with a credit link, see that folder's README). `SCHEMA_VERSION` in `seed.js` is bumped whenever the seed changes so browsers re-seed.
- **Demo clock** starts at **3:14 PM** on every reset, then moves with real time (`dev.advanceClock` jumps it).
- **Two tabs:** open teacher screens in one tab and parent screens in another. Both read the same `localStorage`, and `subscribe` fires when the other tab changes something, so a parent tapping “I’m at the North gate” shows up on the teacher's board right away.
- **Serving `demo.html` on its own:** browsers block ES modules on `file://`, so serve the folder over HTTP (`npx serve` or `python3 -m http.server`). The Vite dev server handles this for the app.
- **Wipe everything:** run `localStorage.removeItem('kiddash:mock-db')` in the browser console, or use `dev.reset()`.
- **Swapping to a real backend later:** replace `src/api.js` with `fetch()` calls that keep the same function names and return shapes; screens don't change.
