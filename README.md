# Kiddash mock API

Create the API with `const api = createKiddashApi()`. Teacher and parent endpoints return a `Promise`. If a call fails, the promise rejects with an error that has a `code`, such as `OFFLINE`. Dev endpoints return right away. Fields ending in `At` are ISO timestamps. Fields ending in `Label` are display text, like `"3:12 PM"`.

The objects used in outputs (child, trip, message…) are listed [at the end](#objects-used-in-outputs).

## Teacher endpoints

All teacher endpoints act as Ms. Chen.

### `teacher.me()`
- **Description:** The signed-in teacher and their classes.
- **Input:** none
- **Output:** `{ id, name, fullName, role, initials, avatarUrl, classes: [class] }`

### `teacher.getPickupBoard(classId?)`
- **Description:** The Pickup tab (T01): the three counts, the "Needs attention" cards and the families at the gate.
- **Input:** `classId`: string, default `"cls_g2"` (Grade 2)
- **Output:** `{ class, counts: { attention, pickedUp, remaining }, attention: [card], arrivalQueue: [queue entry], atGateCount, nextInQueue: queue entry | null, lastSyncAt }`

### `teacher.getArrivalQueue(classId?)`
- **Description:** Families at the gate, earliest arrival first (T02).
- **Input:** `classId`: string, default `"cls_g2"`
- **Output:** `{ gate, families: [queue entry] }`

### `teacher.getRemainingStudents(classId?)`
- **Description:** Children still at school, sorted by first name (T03).
- **Input:** `classId`: string, default `"cls_g2"`
- **Output:** `[child]`

### `teacher.searchStudents(query, options?)`
- **Description:** Finds children still at school whose first, last or full name starts with the search text (T12). An empty result is the "No matches" screen (E01).
- **Input:**
  - `query`: string
  - `options.classId`: string, default `"cls_g2"`
  - `options.includePickedUp`: boolean, default `false`
- **Output:** `{ query, total, results: [child] }`

### `teacher.getStudent(studentId)`
- **Description:** One child's details: where they are, who is picking them up and today's plan (T14).
- **Input:** `studentId`: string, e.g. `"stu_justin"`
- **Output:** `{ student: child, guardians: [guardian], pickupToday: guardian, plan, trip: trip | null, pickup: pickup | null, conversationId }`

### `teacher.getPickupHistory(options?)`
- **Description:** Today's handoffs, newest first (T04, T21).
- **Input:**
  - `options.classId`: string, default `"cls_g2"`
  - `options.query`: string, filters by the child's first name or the guardian's name
  - `options.offset`: number, default `0`
  - `options.limit`: number, default `50`
- **Output:** `{ total, offset, records: [pickup] }`

### `teacher.getPickupRecord(pickupId)`
- **Description:** One handoff record.
- **Input:** `pickupId`: string
- **Output:** `pickup`

### `teacher.getCampusMap(classId?)`
- **Description:** How many children are in each area, based on the teacher's last reports (T11, T13).
- **Input:** `classId`: string, default `"cls_g2"`
- **Output:** `{ class, total, areas: [{ id, name, count, students: [child] }], atGateCount, lastReportAt, lastReportLabel }`

### `teacher.reportLocation(studentId, locationId)`
- **Description:** Records where the teacher just saw a child, and updates the map.
- **Input:**
  - `studentId`: string
  - `locationId`: `"loc_classroom"`, `"loc_library"`, `"loc_gym"` or `"loc_playground"`
- **Output:** `child` (updated)

### `teacher.getConversations()`
- **Description:** The Messages tab (T15): class channels, plus today's private chats with families.
- **Input:** none
- **Output:** `{ atAGlance: { changeCount, since, sinceLabel }, classes: [conversation], pickupConversations: [conversation] }`

### `teacher.getConversation(conversationId, options?)`
- **Description:** One chat with its messages (T16, T18, T22–T24). Opening it marks the family's messages as read.
- **Input:**
  - `conversationId`: string, e.g. `"conv_sofia"`
  - `options.markAsRead`: boolean, default `true`
- **Output:** `conversation`, with `messages: [message]`

### `teacher.sendMessage(conversationId, text)`
- **Description:** Posts a message to a class channel or a private chat.
- **Input:**
  - `conversationId`: string
  - `text`: string
- **Output:** `message`

### `teacher.replyToArrival(studentId, reply?)`
- **Description:** The teacher's Ready or Wait reply to a parent who is approaching or has arrived (T19 → T20, T09 → T10). It posts the reply in the family's chat and clears the attention card.
- **Input:**
  - `studentId`: string
  - `reply.type`: `"ready"` (default) or `"wait"`
  - `reply.minutes`: number, default `5` (Wait only)
  - `reply.text`: string, optional custom message
- **Output:** `{ trip, message, notified }`, where `notified` is the parent's name

### `teacher.getPickupSummary(classId?)`
- **Description:** The "AI summary" of today's pickup changes, built from family messages (T17). It takes about 1.2 seconds to load.
- **Input:** `classId`: string, default `"cls_g2"`
- **Output:** `{ updatedAt, updatedLabel, items: [{ student: child, type, title, detail, source }], disclaimer }`

### `teacher.scanPass(codeOrQr)`
- **Description:** Checks a parent's pickup pass (T05 → T05a).
- **Input:** `codeOrQr`: the pass code (`"KD-DAV-JUS-1"`) or the QR text (`"kiddash-demo://pass/KD-DAV-JUS-1"`)
- **Output:** `{ result, verificationId, student: child, guardian, pickup }`
  - `result` is `"verified"`, `"expired"` (E03), `"already_picked_up"` (E06), `"not_approved"` or `"invalid"`.
  - `verificationId` is only included when `result` is `"verified"`.
  - `pickup` is only included when `result` is `"already_picked_up"`.
  - `student` and `guardian` are left out when `result` is `"invalid"`.

### `teacher.confirmIdentity(verificationId, matches)`
- **Description:** The teacher's answer to "Is this the person standing in front of you?" (T05b, T05c → T08).
- **Input:**
  - `verificationId`: string, from `scanPass`
  - `matches`: boolean
- **Output:**
  - Match: `{ status: "matched", next: "confirm_handoff" }`
  - No match: `{ status: "mismatch", pickupRecorded: false, office: { name, phone }, guidance }`

### `teacher.confirmHandoff(verificationId)`
- **Description:** Records the handoff after a match (T06 → T07). It marks the child picked up and ends the parent's trip.
- **Input:** `verificationId`: string
- **Output:** `{ pickup, counts: { attention, pickedUp, remaining }, nextInQueue: queue entry | null, locationSharingEnded }`

### `teacher.getAlerts(classId?)`
- **Description:** The Alerts tab: open attention cards plus recent activity.
- **Input:** `classId`: string, default `"cls_g2"`
- **Output:** `{ attention: [card], events: [{ id, type, studentId, text, at, timeLabel }] }`

## Parent endpoints

All parent endpoints act as David Han. Where `studentId` is optional, leaving it out means his child, Justin.

### `parent.me()`
- **Description:** The signed-in parent and their children.
- **Input:** none
- **Output:** `{ id, name, firstName, initials, relation, avatarUrl, label, children: [child] }`

### `parent.getToday(studentId?)`
- **Description:** Everything for the Pickup tab. `stage` tells you which screen to show:
  - `not_started`: P01
  - `manual_ready`: P11
  - `on_the_way`: P03 or P12
  - `approaching`: P04
  - `arrived`: P05
  - `picked_up`: P09
  - `trip_ended`: P16

  When the parent is approaching, the teacher's reply switches P04 to P04a (Wait) or P04b (Ready). After arrival it switches P05 to P06 (Wait) or P07 (Ready).
- **Input:** `studentId`: string, optional
- **Output:** `{ stage, student: child, teacher: { name, initials }, plan, trip: trip | null, teacherReply: { type, minutes, at } | null, latestTeacherMessage: message | null, pickup: pickup | null, locationPermission, conversationId }`

### `parent.startTrip(studentId?, options?)`
- **Description:** Starts today's pickup trip (P02 → P03 or P11). With sharing, school is told right away. With manual updates, nothing is sent until "I'm on my way".
- **Input:**
  - `studentId`: string, optional
  - `options.mode`: `"sharing"` (default) or `"manual"`
- **Output:** `trip`

### `parent.sendOnMyWay(tripId)`
- **Description:** "I'm on my way" for a manual trip (P11 → P12).
- **Input:** `tripId`: string
- **Output:** `trip`, with stage `on_the_way`

### `parent.markArrived(tripId)`
- **Description:** "I'm at the North gate" (P05). It adds the parent to the gate queue and alerts the teacher.
- **Input:** `tripId`: string
- **Output:** `trip`, with stage `arrived`

### `parent.endTrip(tripId)`
- **Description:** Ends the trip and stops location sharing (P15 → P16). The child stays at school.
- **Input:** `tripId`: string
- **Output:** `trip`, with status `ended`

### `parent.getPass(studentId?)`
- **Description:** The parent's pickup pass (P08).
- **Input:** `studentId`: string, optional
- **Output:** `pass`

### `parent.refreshPass(studentId?)`
- **Description:** Issues a new pickup pass, valid for 45 minutes (P27).
- **Input:** `studentId`: string, optional
- **Output:** `pass`

### `parent.sendLateUpdate(studentId?, minutes?)`
- **Description:** Tells the teacher the parent is running late (P20 → P21 / P22), e.g. "I’ll be 20 minutes late today. I expect to arrive at 3:35 PM." If the parent is offline, the message is saved as failed (P26).
- **Input:**
  - `studentId`: string, optional
  - `minutes`: number, default `20`
- **Output:** `message`

### `parent.retryMessage(messageId)`
- **Description:** Sends a failed message again (P26).
- **Input:** `messageId`: string
- **Output:** `message`, with status `delivered`

### `parent.getConversations()`
- **Description:** The Messages tab (P17): class announcements, plus the private chat with the teacher.
- **Input:** none
- **Output:** `{ classes: [conversation], private: [conversation] }`

### `parent.getConversation(conversationId, options?)`
- **Description:** One chat with its messages (P18, P19). Opening it marks the messages as read.
- **Input:**
  - `conversationId`: string, e.g. `"conv_justin"`
  - `options.markAsRead`: boolean, default `true`
- **Output:** `conversation`, with `messages: [message]`

### `parent.sendMessage(conversationId, text)`
- **Description:** Sends the teacher a private message (P19). Parents can't post in class channels.
- **Input:**
  - `conversationId`: string
  - `text`: string
- **Output:** `message`

### `parent.getPickupHistory(studentId?)`
- **Description:** The child's confirmed handoffs, newest first (P23).
- **Input:** `studentId`: string, optional
- **Output:** `{ student: child, today: [pickup], earlier: [pickup] }`

### `parent.getReceipt(pickupId)`
- **Description:** The receipt for one handoff (P24, E08).
- **Input:** `pickupId`: string
- **Output:** `pickup`, plus `locationSharingEnded: true`

## Dev endpoints (for testing)

### `dev.scenarios()`
- **Description:** Lists the starting scenarios.
- **Input:** none
- **Output:** `[{ id, label }]`

### `dev.reset(scenarioId?)`
- **Description:** Starts over from a scenario. The clock goes back to 3:14 PM (3:16 PM for `justin-picked-up`).
- **Input:** `scenarioId`: `"teacher-start"` (default), `"parent-start"`, `"parent-approaching"`, `"all-caught-up"` or `"justin-picked-up"`
- **Output:** the scenario ID

### `dev.state()`
- **Description:** A copy of all saved data.
- **Input:** none
- **Output:** object

### `dev.now()`
- **Description:** The current demo time. `api.now()` returns the same thing.
- **Input:** none
- **Output:** ISO timestamp

### `dev.settings()`
- **Description:** The current test settings.
- **Input:** none
- **Output:** `{ latencyMs, offline, locationPermission, cameraPermission, summaryAvailable }`

### `dev.setOffline(offline?)`
- **Description:** Turns offline mode on or off.
- **Input:** `offline`: boolean, default `true`
- **Output:** none

### `dev.setLatency(ms)`
- **Description:** Sets the delay before each call.
- **Input:** `ms`: number
- **Output:** none

### `dev.setLocationPermission(value?)`
- **Description:** Allows or blocks location sharing for trips.
- **Input:** `value`: `"granted"` or `"denied"` (default)
- **Output:** none

### `dev.setSummaryAvailable(value?)`
- **Description:** Turns the AI summary on or off.
- **Input:** `value`: boolean, default `false`
- **Output:** none

### `dev.advanceClock(minutes)`
- **Description:** Moves the demo clock forward.
- **Input:** `minutes`: number
- **Output:** none

### `dev.simulateApproach(studentId?, etaMinutes?)`
- **Description:** Makes the parent's active trip "approaching" (P04, T19).
- **Input:**
  - `studentId`: string, default `"stu_justin"`
  - `etaMinutes`: number, default `2`
- **Output:** none

### `dev.expirePass(studentId?, guardianId?)`
- **Description:** Makes a pickup pass expire (E03, P27).
- **Input:**
  - `studentId`: string, default `"stu_justin"`
  - `guardianId`: string, default `"g_david_han"`
- **Output:** none

### `dev.passCodeFor(studentId?, guardianId?)`
- **Description:** The code the teacher's scanner would read from a pass.
- **Input:** same as `expirePass`
- **Output:** string, e.g. `"KD-DAV-JUS-1"`

### `subscribe(callback)`
- **Description:** Runs `callback` after every data change, including changes made in another tab.
- **Input:** `callback`: function
- **Output:** a function that stops the subscription

## Objects used in outputs

- **child:** `{ id, firstName, lastName, displayName, initials, avatarUrl, classId, className, status, location, statusLine }`
  - `status` is `"at_school"` or `"picked_up"`.
  - `location` is `{ id, name, withStaff, text, reportedBy, reportedAt, reportedLabel }`, or `null` when the child isn't at school.
  - `parent.getToday` always returns `location` as `null`.
- **guardian:** `{ id, name, firstName, initials, relation, avatarUrl, approved, label }`
- **class:** `{ id, name, teacherId, gateId, dismissalTime, channelName }`
- **card:** `{ kind, student: child, guardian, label, detail, quote, at, tripId, conversationId, canReplyReady }`
  - `kind` is `"arrived"`, `"approaching"` or `"message"`.
- **queue entry:** `{ position, tripId, student: child, guardian, arrivedAt, timeLabel, waitingSince }`
- **trip:** `{ id, studentId, mode, status, stage, etaMinutes, sharingLocation, startedAt, arrivedAt, arrivedLabel, endedAt, teacherReply, guardian }`
  - `mode` is `"sharing"` or `"manual"`.
  - `status` is `"active"`, `"ended"` or `"completed"`.
  - `stage` is `"planned"`, `"on_the_way"`, `"approaching"` or `"arrived"`.
  - `teacherReply` is `{ type, minutes, at }` or `null`.
- **plan:** `{ gate, scheduledAt, scheduledLabel, expectedAt, expectedLabel, note, statusText }`
- **message:** `{ id, conversationId, text, kind, status, senderId, senderName, mine, sentAt, timeLabel, relativeLabel, readAt, pickupChange }`
  - `kind` is `"text"`, `"arrival"` or `"teacher_reply"`.
  - `status` is `"delivered"` or `"failed"`.
  - `pickupChange` is set on late updates and notes, and is otherwise `null`.
- **conversation:** `{ id, type, title, classId, subtitle, familyCount, student, guardians, unread, lastMessage, plan }`
  - `type` is `"class"` or `"private"`.
  - `familyCount` is only on class channels.
  - Private chats from `parent.getConversations` also include `teacher`.
- **pickup:** `{ id, at, timeLabel, dayTimeLabel, student: child, guardian, confirmedBy, gate, identityCheck, line }`
- **pass:** `{ id, code, qrPayload, status, issuedAt, expiresAt, gate, student: child, guardian }`
  - `status` is `"active"` or `"expired"`.
  - `qrPayload` is the text to put in the QR code.
