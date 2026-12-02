# Kiddash MVP — product spec

Kiddash coordinates school dismissal between a **teacher** at the gate and **parents** coming to collect their child. This MVP is an adaptive mobile web app (React + TypeScript) running on a mocked backend, built to match the Figma prototype and to support the 10 usability-test tasks.

- Figma file: <https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=13-4>
- Design rules: [design-system.md](./design-system.md) · Data: [mock-api.md](./mock-api.md) · Build order: [roadmap.md](./roadmap.md) · Unresolved: [open-questions.md](./open-questions.md)

Every screen below has a stable **screen ID** (T = teacher, P = parent, E = recovery state). Use the ID in branch names, PR titles, component comments and test names so everyone can trace code back to Figma. Figma links open the exact frame.

> Helper: `F(19-7)` in this doc means `https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash?node-id=19-7`.

---

## 1. Users and goals

| Role | Demo persona | Goal |
|---|---|---|
| Teacher | **Ms. Chen**, Grade 2 (20 children), North gate, dismissal 3:15 PM | See who needs attention, verify each guardian, record each handoff exactly once. |
| Parent | **David Han**, Dad of **Justin H.** | Tell school he is coming, know when Justin is ready, show his pass, get a receipt. |

All people and the school are fictional. Demo clock starts at **3:14 PM**.

## 2. Non-negotiable rules (safety and trust)

These apply to every screen. A PR that breaks one is not mergeable.

1. **Only “Confirm handoff” (T06) records a pickup.** Scanning, matching, swiping, messages, arrival check-ins and AI summaries never remove a child from Remaining.
2. **Approaching ≠ arrived.** Show them separately. The arrival queue (T02) only contains families who checked in at the gate, ordered by **check-in time**, not ETA.
3. **Child + approved guardian are always shown together** when verifying. A mismatch (T08) has no confirm action and keeps the child with the teacher.
4. **No duplicate handoffs.** A second scan of a picked-up child shows E06, never a new record.
5. **Location sharing starts only when the parent explicitly chooses it** (P02) and ends after pickup or when the trip ends. Parents never see their child's on-campus location.
6. **Student location is staff-reported, not GPS.** Always show who reported it and when.
7. **AI summaries only restate real messages**, each linked to its source, and never change pickup authorization. If unavailable, show the original messages (E09).
8. **Offline: block, don't guess.** When offline, verification and handoff are blocked (E04) and the child stays with school. Parent messages that fail are kept as drafts (P26/E10), never silently dropped.
9. **Counts are always computed by the API.** Never hardcode or locally adjust 2 / 12 / 8. Picked up + Remaining = class size; Attention is a subset of Remaining.

## 3. App structure

### 3.1 Entry and roles

- `/` — **Start page (demo sign-in)**. A simple login-style page with the Kiddash logo and a **Teacher / Parent** switch (two tabs or a segmented control). Not in Figma; build it from design-system components only.
  - **Teacher variation:** “Sign in as a teacher”, read-only demo account card “Ms. Chen · Grade 2 · Kiddash Demo School”, primary button **Continue as Ms. Chen** → `/teacher`.
  - **Parent variation:** “Sign in as a parent”, demo account card “David Han · Dad of Justin H. · Grade 2”, primary button **Continue as David Han** → `/parent`.
  - No real authentication and no password field (MVP is a demo). A footnote: “Demo accounts · fictional data”. Small link “Demo controls” → `/dev`.
  - Remember the last chosen role in `sessionStorage` only to preselect the switch. A “Sign out” item in each role's header menu returns to `/` (teacher: the “TEACHER” menu; parent: the “PARENT” menu). (Q6)
- The role is chosen by URL prefix (`/teacher/*`, `/parent/*`). Teacher and parent can run in **two browser tabs at once**; they share the mock database and update live.
- `/dev` — **Demo controls** panel (Figma “Teacher / Demo events” F(169-9601), “Parent / Demo events” F(168-3717)): reset scenario, go offline, deny location, simulate approach, expire pass, advance clock, turn AI summary off. Also reachable by tapping the “Demo” badge in the teacher header.
- `/dev/components` — living style guide: every shared component in every state (roadmap M1).

### 3.2 Navigation

| Role | Bottom nav (fixed order) | Header right |
|---|---|---|
| Teacher | **Map · Pickup · Chat · Alerts** (Pickup is home) | “TEACHER” account menu (Sign out) + “Demo” badge. No class switcher: the demo teacher always sees Grade 2 (removed for the demo, Xiping 2026-11-29) |
| Parent | **Pickup · Chat** (Pickup is home; the “My code” tab was removed 2026-11-30, see §5.3) | “PARENT” label |

Full-screen focused flows (scanner T05–T08, trip setup P02, end trip P15) hide the bottom nav and show a Close (×) that returns to where the user came from, at the same list position.

### 3.3 Route map

Routes are the contract between people building different screens. Do not rename without updating this table.

**Teacher**

| Route | Screens | Nav tab |
|---|---|---|
| `/teacher` | T01, T19/T19a sheet, T20, T10 sheets, E05 | Pickup |
| `/teacher/arrivals` | T02 | Pickup |
| `/teacher/remaining` | T03 | Pickup |
| `/teacher/history` | T04 → T21 (“View earlier 8 pickups”) | Pickup |
| `/teacher/history/:pickupId` | Teacher pickup receipt F(169-9475) | Pickup |
| `/teacher/respond/:studentId/wait` | T09 | Pickup |
| `/teacher/scan` | T05, T05a/b/c, T06, T07, T08, E02, E03, E04, E06 | (nav hidden) |
| `/teacher/students/:studentId` | T14 | Map |
| `/teacher/map` | T11; `?q=` → T12 / E01; `?student=` → T13 | Map |
| `/teacher/chat` | T15 | Chat |
| `/teacher/chat/summary` | T17, E09 | Chat |
| `/teacher/chat/:conversationId` | T16 (class), T18 / T22 / T23 (private), T24 (Grade 1) | Chat |
| `/teacher/alerts` | Alerts F(169-9445) | Alerts |

**Parent**

| Route | Screens | Nav tab |
|---|---|---|
| `/parent` | P01, P03–P07, P04a, P04b, P09, P11, P12, P16 (chosen by `stage`, see §5.1) | Pickup |
| `/parent/trip/start` | P02, location permission prompt F(168-3593), P10 | (nav hidden) |
| `/parent/trip/options` | P13 (sharing) / P14 (manual) | Pickup |
| `/parent/trip/end` | P15 | (nav hidden) |
| `/parent/late` | P20 → P21 / P22, P26 | Pickup |
| `/parent/pass` | P08, P25, P27/E07 | Pickup |
| `/parent/chat` | P17 | Chat |
| `/parent/chat/:conversationId` | P18 (class), P19 (private), E10 | Chat |
| `/parent/history` | P23 | Pickup |
| `/parent/history/:pickupId` | P24 / E08 | Pickup |

## 4. Teacher screens

Screen content below is the real copy from Figma (demo data shown). Bind it to API data; do not hardcode names, times or counts.

### 4.1 Pickup overview (Figma section “01 / Pickup overview”, F(53-3927))

**T01 · Pickup / Teacher start** — F(19-7) — `/teacher`
- Search “Find a student” (navigates to `/teacher/map?q=`).
- Count tiles: **2 Attention · 12 Picked up · 8 Remaining**. Attention tile is selected by default and shows the “Needs attention” list. Remaining → `/teacher/remaining`. Picked up → `/teacher/history`.
- Section header “Needs attention” with link “**3 at gate →**” (`/teacher/arrivals`).
- Attention cards, newest first. Arrived: “Justin H. · Dad arrived · Just now · “I’m at the North gate.” · Reply →”. Message: “Sofia R. · New message · 2 min ago · “I’ll be 20 minutes late today.” · Reply →”.
  - Arrived/approaching card → opens the approaching response sheet (T19/T19a).
  - Message card → opens that private conversation (T18 / T22).
- Empty attention list: “You’re all caught up. No updates need a reply. Children remain in your care until handoff.” (also E05).
- Primary button **Scan pickup code** (honey) → `/teacher/scan`.
- API: `teacher.getPickupBoard()`; re-fetch on `api.subscribe`.

**T02 · Arrival order** — F(19-134) — `/teacher/arrivals`
- “‹ Back to pickup”. Title “3 families at the gate”, subtitle “North gate · Ordered by arrival time”.
- Rows: “1 Justin H. · David Han · Dad · 3:12 PM ›”, “2 Noah K. · Jordan Kim · Mom · 3:13 PM”, “3 Emma L. · Alex Li · Dad · 3:14 PM”. Row → T14.
- Notice “Next: Justin H. · Parent is waiting. Verify their pickup pass before the handoff.”
- **Scan pickup code**. API: `teacher.getArrivalQueue()`.

**T03 · Still at school** — F(19-223) — `/teacher/remaining`
- “8 remaining”, search, alphabetical rows with status line from the API (“Playground · Parent here”, “Classroom · New message”, “Library · No update”). Row → T14. API: `getRemainingStudents()`.

**T04 · Pickup history** — F(19-346) and **T21 · Earlier pickups** — F(32-1147) — `/teacher/history`
- “12 picked up · Today · Latest handoff first”, “Search pickup history” (F(169-9513); no result → F(169-9523)).
- One scrolling list of all pickups today, latest first (“Ben L. · Mom · Vivian Lee · 3:11 PM ✓”). Decided by Xiping in the M2 review: no “View earlier 8 pickups” split, so T21 is folded into T04. Back link, title and search stay fixed while the list scrolls.
- API: `getPickupHistory({ query? })`.

### 4.2 Parent approaching (section “02 / Parent approaching”, F(55-3927))

Sheet over T01 with 28% scrim. Opened from an arrived/approaching attention card.

**T19 · Parent approaching** — F(44-2943). Eyebrow “PARENT APPROACHING”, “Justin’s dad is almost here.”, “David Han · Dad”, “About 2 min · North gate”, “On Justin’s pickup list”, “Can you get Justin ready?”, buttons **← Wait** / **Ready →**, footnote “Your reply goes straight to David.”
**T19a · Parent arrived** — F(169-9126). Same sheet: “Justin’s dad is here.”, “At the North gate · 3:12 PM”.
- **Ready →** → `replyToArrival(id, { type: 'ready' })` → **T20 · Getting Justin ready** F(44-3058): ✓ “Getting Justin ready. David has been notified. Justin stays in your care.” + “Back to pickup”. Parent sees P07 (arrived) or P04b (approaching).
- **← Wait** → **T09 · Need more time** F(19-754) (`/teacher/respond/:studentId/wait`): “A little more time · Send a clear update to Justin’s dad.”, David’s last message, hours + minutes scroll wheels (10 minutes by default; Figma shows chips **2 minutes / 5 minutes**, see open-questions Q31), editable reply “Justin isn’t quite ready. Please wait at the North gate — I need about 10 more minutes.”, **Send update**, “Write a different reply”. Send → `replyToArrival(id, { type: 'wait', minutes, text })` → **T10 · Wait update delivered** F(44-3161) sheet on T01 (honey): “A little more time. David has been notified. Please wait about 10 minutes.” Parent sees P06 (arrived) or P04a (approaching).
- After replying, the card leaves Needs attention (the API handles it).

### 4.3 Scan and check the guardian (section “03”, F(55-3928)) — `/teacher/scan`

One full-screen flow; nav hidden; × returns to the source list.

| ID | Figma | Content | Next |
|---|---|---|---|
| T05 · Scan pickup pass | F(19-439) | “Scan pickup pass. Ask the parent to show their pickup code.” Scanner “Align the pickup code here”, “Ready for their pickup pass. The child and approved guardian will appear here after scanning.” “Can’t scan? Get help” (F(140-4096) / F(140-4109)), “Camera is on only while this screen is open.” | `scanPass(code)` |
| T05a · Match the pickup | F(44-3268) | “Is this the person standing in front of you?” chip “✓ Pickup pass verified”, pair Justin H. (Grade 2) → David Han (Dad · Authorized), buttons “← Doesn’t match” / “Matches →”, hint “Swipe the pair, or tap a choice.” | Matches → T06; Doesn’t match → T08 |
| T05b · Swipe right | F(44-3674) | Drag state: sage, “Match”. Release → T06. | |
| T05c · Swipe left | F(44-4083) | Drag state: clay, “Check”. Release → T08. | |
| T06 · Confirm the handoff | F(19-517) | “Hand Justin to David, then confirm below.” “Identity checked”, pair, “Confirm below after the handoff.” **Confirm handoff** (clay), “Back to identity check”. | `confirmHandoff()` → T07 |
| T07 · Handoff complete | F(19-596) | Counts update, chip “Handoff recorded”, “Justin is picked up. David Han · Dad · Today, 3:15 PM”, “7 children still at school. Justin has moved to pickup history. Parent location sharing has ended.”, “Next: Noah K. · Jordan Kim · Waiting since 3:13 PM”, **Scan pickup code**, “View pickup record”. Shown on Pickup with nav. | |
| T08 · Let’s check with school | F(19-682) | “This person doesn’t match the pickup pass.” Notice “Keep Justin with you while the school checks.” “Contact school office”, “Scan another pass”, footnote “Pickup has not been recorded.” | |

Scanner input in the MVP (Q12): **the real camera is used.**
- On T05 open the rear camera with `getUserMedia({ video: { facingMode: 'environment' } })` and decode QR codes with a small library (recommended: `qr-scanner` or `@zxing/browser`; pick one in the T-C PR). Pass the decoded text straight to `scanPass()`; it accepts the full `kiddash-demo://pass/...` payload from the parent's P08 QR.
- Stop the camera as soon as a code is read, when the user closes the scanner, and when the tab is hidden. “Camera is on only while this screen is open.” Never save frames.
- Permission denied / no camera → E02. The camera needs a secure context: `localhost` works; testing on a phone needs HTTPS (for example Vite `--host` with the basic-ssl plugin, or the deployed preview).
- Fallbacks stay: a **manual code entry** field (“Can’t scan? Get help”), and in demo mode a “Use demo pass for Justin” button that calls `dev.passCodeFor('stu_justin')`, so desktop demos and tests work without a camera.
- Demo: open the parent's P08 pass on one phone and scan it with the teacher's phone.

Scan results: `verified` → T05a; `expired` → E03; `already_picked_up` → E06; `invalid` / `not_approved` → T08-style notice “This pass can’t be used.” Offline → E04. Camera blocked → E02.

### 4.4 Find a student (section “05”, F(55-3930))

- **T11 · Campus map** — F(19-897) — `/teacher/map`: “Where’s everyone? Grade 2 · Last reports at 3:14 PM”, search, map with area counts (Classrooms 4, Playground 3, Library 1, Gym 0, North gate), “8 students on campus. Area totals reflect the latest staff update. Tap a location or search a student.” Area tap → area panel (F(169-9549) Classrooms, F(169-9568) Playground, F(169-9584) Library, F(169-9594) Gym). API `getCampusMap()`.
  - **M2 redesign (Xiping):** the map is the illustrated campus (design-system §4 “Campus map”) and the map fills the page on load (“Grade 2 · Last reports at 3:14 PM” floats on it; the title and the “8 students on campus…” line are screen-reader only). A drag sheet pops up only on a pick: area tap → area list, gate tap → families in arrival order, search → T12/E01, typing → up to 4 suggestions (a tap goes straight to T13). ×, swipe down, a tap on the map or Escape closes it. Rows say “Reported at 3:14 PM by Ms. Chen”, plus “N min ago” when 10+ min old and “Parent here” when the family is at the gate.
- **T12 · Search results** — F(19-994): “1 student found · Results in Grade 2”, row “Justin H. · Playground · With Ms. Chen”, “Location reported by Ms. Chen at 3:14 PM.”, **Show Justin on map**. No results → **E01** F(169-8346): “No matches for “Jusin””, “Try a different spelling”, “Clear search”, “View remaining students”. Keep the query in the field.
- **T13 · Student located** — F(19-1069): “Here’s Justin.” only Justin highlighted, “Reported at 3:14 PM · Not a live GPS location”, **View student details**. M2 redesign: camera pans to Justin, ripple + pin; the sheet adds “This report is N min old. Check with {staff}.” when 10+ min old and “{guardian} · {relation} is at the North gate. Waiting since 3:12 PM.” when the family is there.
- **T14 · Student details** — F(19-1164) — `/teacher/students/:id`: “Justin H. · Grade 2 · Ms. Chen”, Current location (“Playground · With Ms. Chen · Reported today at 3:14 PM”), Pickup today (“David Han · Dad · On approved pickup list ✓”), Today’s plan (“North gate · 3:15 PM · Parent has arrived.”), **Message guardian**. API `getStudent()`.

### 4.5 Messages and pickup changes (section “06”, F(55-3931))

- **T15 · Messages** — F(19-1245) — `/teacher/chat`: “Class updates and pickup conversations”, “Search messages” (F(169-9533)), card “Today, at a glance · 2 pickup changes since 2:30 PM · Review summary →” (→ T17), “Your classes” (Grade 2 Dismissal, Grade 1 Dismissal), “Pickup conversations” (Sofia R. · Elena …). API `getConversations()`.
- **Every chat screen** (teacher and parent): messages scroll between a fixed title and a fixed one-line composer with Send inside it. When the phone keyboard opens, the composer stays right above it, the message list is pushed up (newest message stays visible) and the bottom nav hides, like iMessage (Xiping, M2 review).
- **T16 · Class chat** — F(19-1346): “Grade 2 Dismissal · 20 families · Class announcements”, messages, inline AI summary card, composer “Write to the class…” (F(169-9502)).
- **T17 · Today’s pickup changes** — F(19-1413) — `/teacher/chat/summary`: “Pickup, at a glance · AI summary · Updated at 3:14 PM”, items with sources, disclaimer, **Review Sofia’s message**. Loading/unavailable → **E09** F(169-9068): “Gathering today’s updates…”, “Open class messages”. API `getPickupSummary()` (~1.2s).
- **T18 · Summary source / Reply** — F(19-1481); **T22 · Noah** — F(169-9250); **T23 · David** — F(169-9315): private conversation with Today’s plan card (“Expected arrival: 3:35 PM · Sofia remains on the school roster.”) and composer “Message Elena…” (F(169-9485)). Opening marks it read.
- **T24 · Grade 1 announcements** — F(169-9380).

### 4.6 Alerts — F(169-9445) — `/teacher/alerts`
Open attention items + recent activity log (handoffs, arrivals, mismatches). API `getAlerts()`.

### 4.7 Teacher recovery states (page “06 · States & usability”, F(13-6))

| ID | Figma | When | Copy (key lines) | Actions |
|---|---|---|---|---|
| E01 | F(169-8346) | Search has no result | No matches for “Jusin” · Try a different spelling | Clear search · View remaining students |
| E02 | F(169-8408) | Camera blocked | Turn on the camera to scan. · Camera access is off · No photo is saved. | Open camera settings · Back to pickup |
| E03 | F(169-8795) | Expired pass | Chip “Pass expired” · Ask for a new pickup pass. · No handoff recorded | Scan again · Back to pickup |
| E04 | F(169-8864) | Offline | Chip “Offline · Last sync 3:14 PM” · We can’t verify this pickup yet. · Keep the child with school… | Try reconnecting · Call school office |
| E05 | F(169-8922) | No attention items | “No unresolved updates” · You’re all caught up. | Scan pickup code · View remaining students |
| E06 | F(169-8998) | Already picked up | Chip “Already recorded” · Justin is already picked up. · No duplicate handoff was created. · Confirmed by Ms. Chen | View pickup history · Scan pickup code |
| E09 | F(169-9068) | Summary loading / unavailable | Gathering today’s updates… · Never invent missing updates. | Open class messages (+ Retry when failed) |

## 5. Parent screens (page “05 · Parent / Integrated”, F(13-5))

Use the **integrated flow** (sections “Parent / 01–04”). Ignore the section “Archive · Parent v1 / reference only” — it uses old screen numbers.

M3 (branch `feat/parent-screens`) builds every parent route. The frames' text layers are saved in [figma/parent-layer-text.md](./figma/parent-layer-text.md) (the Figma seat limit blocked screenshots); copy that Figma doesn't spell out (open-row labels, the location prompt, scene captions) is listed in open-questions Q17.

### 5.1 Pickup tab — `/parent`

The Pickup tab is one screen whose content depends on `parent.getToday().stage` and `teacherReply`. Layout is always: heading + “Justin H. · …” subtitle → `JourneyScene` → context text → primary open row/button → links “Running late?” (→ `/parent/late`) and “Trip options” (→ `/parent/trip/options`).

| Stage (API) | teacherReply | Screen | Figma | Heading / key copy |
|---|---|---|---|---|
| `not_started` | — | P01 · Parent start | F(94-1221) | “Time for pickup.” “Justin H. · Today, 3:15 PM” “Start this pickup when you’re ready. You choose whether to share…” Open row “Start today’s pickup” → P02 |
| `manual_ready` | — | P11 · Send a manual heads-up | F(108-2577) | “Ready when you are.” “No heads-up sent yet. Tell Ms. Chen when you leave. Your location won’t be shared.” → `sendOnMyWay` |
| `on_the_way` (sharing) | — | P03 · On the way | F(94-1394) | “You’re on your way.” “Ms. Chen can see that you’re on your way…” action “I’m at the North gate” → `markArrived` |
| `on_the_way` (manual) | — | P12 · Manual trip active | F(94-2279) | “School knows.” “Ms. Chen knows you’re on your way. Tell her when you reach the gate.” |
| `approaching` | none | P04 · Almost at school | F(94-1493) | “Nearly there.” “Ms. Chen has your heads-up. Justin is still with the class.” |
| `approaching` | wait | P04a | F(122-2916) | “A little more time.” “Justin H. · About 2 min away” teacher message |
| `approaching` | ready | P04b | F(122-3017) | “Ms. Chen is ready.” “I’m bringing Justin to the North gate.” |
| `arrived` | none | P05 · Arrival received | F(108-2409) | “You’re checked in.” “School received your arrival. Waiting for Ms. Chen’s reply.” |
| `arrived` | wait | P06 · Teacher needs a moment | F(94-1592) | “A little more time.” “Justin needs about 5 more minutes. Please wait at North gate.” |
| `arrived` | ready | P07 · Child is on the way | F(94-1696) | “Justin is coming.” “I’m bringing Justin to you now.” |
| `picked_up` | — | P09 · Pickup complete | F(94-2177) | “Together again.” “Justin H. · Picked up at {time}” “Ms. Chen confirmed the handoff to David Han. Location sharing has ended.” → receipt P24 |
| `trip_ended` | — | P16 · Trip ended | F(94-2685) | “Trip ended.” “Justin H. is still at school. Location sharing is off.” “Message teacher”, “View pickup pass” |

Links under the open row follow each Figma frame (P01 “Running late? · View pickup pass” because there is no trip yet; P11 “Back to options · View pickup pass”; P04a/P04b/P05 “Message teacher · Trip options”; P16 “Message teacher · View pickup pass”). P09 shows “Message teacher · Pickup history” instead of Figma's “Running late? · Trip options”, which don't apply after pickup (Q17).

The teacher's exact reply text (`latestTeacherMessage`) is always shown with “Ms. Chen · Just now”.

### 5.2 Trip setup and management

- **P02 · Choose arrival updates** — F(94-1321) — `/parent/trip/start`: “Your trip. Your choice. Only for today’s pickup · North gate. How should school hear from you?” Two choices: share location for this trip / manual updates (“No location shared. Messages and your pickup pass still work”). “Sharing stops after pickup or when you end this trip.” Sharing → demo permission prompt F(168-3593) (an in-app sheet “Allow Kiddash to use your location?” with **Allow for this trip** / **Don’t allow**; no real GPS is read) → `startTrip({mode:'sharing'})`; “Don’t allow” goes straight to P10; `LOCATION_DENIED` → **P10 · Permission declined** F(108-2506): “You can still check in.” “Location settings” (F(168-3606)) and manual heads-up. Manual → `startTrip({mode:'manual'})` → P11.
- **P13 · Trip options / sharing on** F(108-2674) and **P14 · manual** F(108-2746) — `/parent/trip/options`: “This pickup. Justin H. · Trip active”, sharing status, “Message Ms. Chen”, “Pickup history”, and an **End trip** action.
- **P15 · End trip confirmation** — F(94-2615): “End this pickup trip? Justin H. is still at school. Location sharing will stop and Ms. Chen will see that your arrival request has ended. Justin stays on the school’s remaining list.” Safe first action “Keep trip active”; “End trip” → `endTrip()` → P16.

### 5.3 Pickup pass — `/parent/pass` (opens after “I’m at school”)

- **No “My code” tab** (Xiping, 2026-11-30). The code exists only after the parent taps **I’m at school**, which also puts the family in Arrived; that tap opens this screen. Opened before check-in, it shows “Your pickup code. It shows when you’re at school.” with an **I’m at school** row (guessed copy, open-questions Q27 note). Late families check in the same way: a late time or school-zone trigger only rings the teacher's card. After the handoff the screen returns to the Pickup tab.

- **P08 · Pickup pass** — F(94-1797): “Your pickup pass. Justin H. · Today · North gate”, QR (from `qrPayload`), “David Han · Dad · On Justin’s approved pickup list”, “Show this to the teacher. Pickup is recorded only after the teacher confirms the handoff.” Status line reflects the journey (“Ms. Chen is bringing Justin”).
- Expired → **P27 / E07 · Refresh pickup pass** F(168-3657): “Let’s get a new pass. Justin’s approved pickup details haven’t changed.” → `refreshPass()`.
- Load failure → **P25 · Pickup pass unavailable** F(108-3153): “Let’s get your pass. Your pass couldn’t load. Check your connection and try again.” “Message teacher”, “Back to pickup”, office help F(168-3616).

### 5.4 Messages and late update

- **P17 · Messages** — F(108-2818) — `/parent/chat`: “Messages. School updates and your pickup. Choose who you’re talking to.” Class announcements (“Ms. Chen · North gate pickup today · Updates for every family in Grade 2”) and private (“Ms. Chen · Private · About Justin’s pickup · Only your family and the teacher”).
- **P18 · Class announcement** — F(94-2553): read-only for parents, “Read by you · 3:02 PM”, “Your reply goes only to the teacher.”
- **P19 · Private conversation** — F(108-2893): “Only your family and Ms. Chen can see this.”, composer “Message Ms. Chen…”, “Send becomes available when you type.” (draft F(168-3626)).
- **P20 · Late update composer** — F(94-2378) — `/parent/late`: “A quick heads-up. To Ms. Chen · About Justin H.”, “When will you arrive?” hour + minute wheels for the **arrival time** in 5-minute steps (20 minutes after pickup by default; Figma's **10 / 20 / 30 min** chips show as clock times, e.g. 3:25 / 3:35 / 3:45 PM; open-questions Q31, Q34), message preview labelled “Message preview · Not sent yet” (dashed, see-through) “I’ll be 20 minutes late today. I expect to arrive at 3:35 PM.” (edit: F(168-3643)). A time at or before the usual pickup, or already past, shows a warning and Send stays off. Send → `sendLateUpdate(undefined, { expectedAt })`.
  - No trip → **P21 · before departure** F(94-2452): “Update delivered. Justin H. · Expected at 3:35 PM. Your pickup trip hasn’t started. Sending this message does not turn on location sharing.”
  - Trip active → **P22 · trip active** F(108-2952): “Your pickup trip is still active. This message has not changed your location-sharing choice.”
  - Failure → **P26 · Message not sent** F(108-3224) / **E10** F(29-707): “Your update didn’t send. Ms. Chen hasn’t received it. Your draft is saved. Check your connection, then try again.” “Edit draft” / retry → `retryMessage(id)`.

### 5.5 History

- **P23 · Pickup history** — F(108-3020): Today + earlier confirmed handoffs (“Confirmed by Ms. Chen · North gate”); empty “No pickup has been recorded today.”
- **P24 · Pickup receipt** — F(108-3079), also **E08** F(29-548): “Safely together. Pickup confirmed · Today, {time}. Picked up by David Han · Dad. Confirmed by Ms. Chen. Pickup location North gate. Identity check: Approved pickup pass + teacher check. Location sharing ended with this pickup.”

## 6. Cross-role behavior (what each action changes)

| Action | Teacher sees | Parent sees |
|---|---|---|
| Parent starts sharing trip | T03 status “Parent on the way” | P03 |
| Demo: `simulateApproach` | Attention card “Approaching · About 2 min” (T19) | P04 |
| Parent taps “I’m at the North gate” | Attention “Dad arrived”, joins T02 queue, T03 “Parent here” | P05 |
| Teacher Ready | Card clears; T20 | P07 / P04b |
| Teacher Wait (5 min) | Card clears; T10 | P06 / P04a |
| Teacher Confirm handoff | T07; counts 13 / 7; queue advances | P09, sharing off |
| Parent sends late update | Attention “New message”; T17 summary item | P21 / P22 |
| Parent ends trip | Leaves queue; child stays Remaining | P16 |

Both tabs must reflect changes without reload: subscribe to `api.subscribe` (see mock-api.md).

## 7. Usability-test coverage (Figma “Evaluation”, F(29-781))

The MVP is done when all 10 tasks can be completed end to end with the seeded data, starting from a reset scenario.

| # | Task | Path | Success |
|---|---|---|---|
| 1 | How many families have arrived? | T01 → T02 | Reports 3 arrived; distinguishes approaching |
| 2 | Verify Justin's dad and record pickup | T05 → T05a → T06 → T07 | One handoff recorded |
| 3 | What changed while you were teaching? | T15 → T17 → T18 | Reports Sofia's 20-min delay and its source |
| 4 | Justin needs five more minutes | T19 → T09 → T10 | Wait update delivered |
| 5 | Serve whoever arrived first | T02 → T05 → T06 → T07 | Justin first; Remaining 8 → 7 |
| 6 | Where is Justin? | T11 → T12 → T13 → T14 | Playground, Ms. Chen, 3:14 PM |
| 7 | Tell school you're leaving | P01 → P02 → P03 (or P11/P12) | Intentional trip heads-up |
| 8 | Show your pickup credential | P05 → P08 | Correct child + guardian pass |
| 9 | You'll be 20 minutes late | P01 → P20 → P21 | Private update delivered |
| 10 | Read today's class announcement | P17 → P18 | Reports North gate + pass instruction |

## 8. Out of scope for the MVP

Real authentication, real backend/database, push notifications, real GPS or maps, real AI calls (the summary is computed from seeded messages), multiple schools, admin/office tools, translations, tablet/desktop layouts, native apps.
