# Official demo scenario

One continuous story that shows most of Kiddash in about 15 minutes on **two phones**: a teacher phone (Ms. Chen) and a parent phone that signs in as several families in turn. It replaces jumping between the small `/dev` scenarios.

> **Status: built** on branch `feat/demo-scenario` (Xiping approved the flow on 2026-11-30). Q19–Q29 in [open-questions.md](./open-questions.md) use their stated defaults. Suggestions that Xiping hasn't confirmed are marked _(suggestion)_.
>
> **Run it:** `npm run demo` on the laptop, then open the `https://<laptop-ip>:5173` address it prints on both phones (accept the self-signed certificate once). Open `/dev` for the demo director and tap **Reset to the official demo**. Restarting `npm run demo` also resets it; open phones pick up the new data by themselves. The director’s chip shows **Connected to the laptop** when a phone really shares the laptop’s data (**This browser only** means it was opened from `npm run dev`; **Not connected to the laptop** means it can’t reach the laptop right now and keeps retrying). `e2e/demo.spec.ts` plays steps 1–8 on two simulated phones; `kiddash-mock-backend/test/demo-script.mjs` checks the same story against the backend.

- Product rules in [product-spec.md §2](./product-spec.md#2-non-negotiable-rules-safety-and-trust) still apply: only “Confirm handoff” records a pickup, counts come from the API, the teacher always sees who reported a location and when, and nothing is guessed while offline.
- Dismissal time and place used throughout: **3:15 PM at the North gate** _(suggestion; replace if the real demo uses another)_.

---

## 1. Before anything else: two phones need one shared backend

Today the mock backend keeps its database in each browser's `localStorage`. Two tabs on **one** browser stay in sync, but two **phones** each get their own copy and never see each other's changes.

**Proposal:** a small demo server on the laptop that runs the same mock backend (`kiddash-mock-backend/src/api.js`) in Node and serves it over HTTPS on the LAN, next to the app (`npm run demo`).
- The app calls it with `fetch()` instead of importing the mock. Only `src/api/client.ts` changes, which is the swap the [mock API rules](./mock-api.md#1-rules) already plan for.
- Live updates arrive over Server-Sent Events, replacing the `storage` event.
- Both phones open `https://<laptop>.local:5173`. HTTPS is already needed for the camera (`npm run dev:https`).
- Fallback when there's no shared Wi-Fi: one phone in split view, or a laptop with two windows.

Everything below assumes this server. (Q19)

## 2. Cast and accounts

The start page's **Parent** variation lists demo accounts to choose from instead of only David Han. A phone signs in as one family, and **Sign out** goes back to the list. _(What changes: the backend learns which guardian is signed in. Today it is fixed to David Han.)_

| Role | Account | Child (Grade 2) | Used for |
|---|---|---|---|
| Teacher | **Ms. Chen** | the whole class (20) | teacher phone, all steps |
| Regular | **David Han** · Dad | Justin H. | main regular pickup (step 6) |
| Regular | **Jordan Kim** · Mom | Noah K. | regular pickup (step 6) |
| Regular | **Alex Li** · Dad | Emma L. | regular pickup (step 6) |
| Regular | **Raj Patel** · Dad | Lucas P. | spare regular |
| Late, by time | **Elena Rossi** · Mom | Sofia R. | “20 minutes late” → rings at 3:35 PM (steps 3, 7) |
| Late, by location | **Claire Martin** · Mom | Oliver M. | “I’m not sure when I can arrive” → rings when she reaches school (steps 3, 8) |

All people are fictional and already exist in the seed. Other families need no account.

## 3. Demo clock and the director panel

- The demo clock starts at **2:50 PM** and runs in real time. Times below are what the phones show.
- **Demo director** on `/dev` _(suggestion)_, reachable from the teacher's “Demo” badge or a laptop. It shows the demo time and has one button per jump:
  1. **Reset to the official demo** (step 1 state, 2:50 PM)
  2. **Jump to dismissal** (3:14 PM)
  3. **Jump to 3:35 PM** (Elena's late time)
  4. **+5 min**
  5. **Claire enters the school zone** (fires the location trigger)
- The old scenario and event controls are hidden (Xiping, 2026-11-30). Tests and teammates can still open them at `/dev?tools=all`.

## 4. The script

Each step lists the **state** going in, what the presenter **does**, and what each phone **shows**.

### Step 1 · T1 · Publish today's dismissal update (teacher, 2:50 PM)

**State (official demo seed):**
- All 20 children are at school, spread across campus: Classrooms 7, Library 4, Playground 6, Gym 3. Each was reported by Ms. Chen at 2:45 PM.
- Pickup board: **20 Not arrived · 0 Arrived · 0 Picked up**. Needs attention is empty, 0 families at the gate.
- The Grade 2 Dismissal chat is empty. Alerts is empty. No trips, no late notices, no pickups today. Earlier days' pickup history is kept so P23 isn't empty.

**Does:** on Pickup, the empty Needs attention area offers **Publish today’s dismissal update** → it opens the class chat with the text filled in: “Today’s dismissal is at 3:15 PM at the North gate. Please have your pickup pass ready.” Ms. Chen can edit it, then taps Send.

**Shows:** the message in the class chat (teacher). Every parent account now has one unread announcement.

_What changes:_ a preset “Dismissal update” chip above the class composer (T16), and the shortcut on the empty board. (Q20)

### Step 2 · P1 · Parent receives the update (parent phone, as Elena Rossi)

**Does:** sign in as Elena. A pop-up card appears over the Pickup tab: “New from Ms. Chen · Grade 2 Dismissal” with the message preview, a **Check out group chat** button and **Later**.

**Shows:** **Check out group chat** opens the class announcement (P18) and marks it read, so the pop-up doesn't come back. **Later** hides it until the next sign-in. The Chat tab shows a dot while it is unread.

_What changes:_ an in-app notice on sign-in for unread class announcements. It is not a real push notification (out of MVP scope). (Q21)

### Step 3 · P1 · Tell school you'll be late (parent phone, Elena, then Claire)

**Does (Elena):** in the class announcement, the bottom action is now **Running late?** (it replaces “Reply to Ms. Chen”). The late update screen (P20) offers:
- **10 min · 20 min · 30 min**, plus **Other time** (a time picker in 5-minute steps).
- **I’m not sure when I can arrive**.

Elena picks **20 min** → “I’ll be 20 minutes late today. I expect to arrive at 3:35 PM.” → **Send update** → “Update delivered.” (P21).

**Does (Claire):** sign out, sign in as Claire, check the group chat, **Running late?** → **I’m not sure when I can arrive** → the app asks to use her location for this pickup only (“We’ll let Ms. Chen know when you’re near school.”) → Allow → “Update delivered. Ms. Chen will be told when you reach school.”

**Shows (teacher):** two new **Needs attention** items, quiet for now:
- “Sofia R. · Late pickup · Expected 3:35 PM” (time trigger)
- “Oliver M. · Late pickup · Time not set · We’ll tell you when Claire is near school” (location trigger)

_What changes:_ the P20 options, the location consent for “not sure”, and one **late pickup item** on the teacher side that holds a trigger (time or location). The separate “Reply to Ms. Chen” entry on P18 is removed. (Q22, Q23)

### Step 4 · Teacher acknowledges with a preset reply (teacher, ~3:00 PM)

**Does:** open Sofia's item. Preset replies appear as chips:
- “Got it, see you at 3:35 PM.”
- “Thanks for letting me know. Sofia will wait with me.”
- “No problem. Take your time.”

One tap sends the reply to the private chat. Ms. Chen can also type her own. Do the same for Oliver.

**Shows:**
- The parent sees the reply in the private chat and on the Pickup tab.
- The item **stays** under Needs attention with an “Replied” tag and its trigger (“Rings at 3:35 PM” / “Rings when Claire is near”). It doesn't need another reply until it rings.

_What changes:_ preset reply chips, and late items that stay after a reply instead of clearing. (Q24)

### Step 5 · Before dismissal: find everyone (teacher, presenter taps “Jump to dismissal” → 3:14 PM)

**Does:** Map tab. Ms. Chen checks the areas (Classrooms 7, Library 4, Playground 6, Gym 3), searches “Noah” to find him, and taps the Library to see who is there.

**Shows:** the illustrated campus map that is already built (T11–T13). _Optional:_ “Noah reported in Library” from the director to show a live move.

### Step 6 · Regular pickup at 3:15 PM (parent phone as David, then Jordan, then Alex; teacher phone)

**Does (parent):** sign in as David. The Pickup tab's main action is **I’m at school** (it replaces “Start today’s pickup”). Tap it → his pickup pass opens with the code. There is no “My code” tab: the code only exists after **I’m at school**, so every pickup starts with a check-in. Back on Pickup it reads “You’re checked in.” Repeat as Jordan and Alex.

**Shows (teacher):**
- Each family moves from **Not arrived** to **Arrived**, in arrival order (Justin 1, Noah 2, Emma 3).
- There is no Needs attention card and no swipe for a regular arrival: Ms. Chen simply brings the child out.

**Does (teacher):** **Scan pickup code** → scan David's pass on the parent phone → the pair matches → **Confirm handoff**.

**Shows:**
- Justin moves from **Arrived** to **Picked up**.
- David's phone shows “Together again.” (P09) and the receipt.
- Counts read **17 Not arrived · 2 Arrived · 1 Picked up**. Repeat for Noah and Emma.

_What changes:_
- “I’m at school” for regular families: an arrival with no trip setup and no location.
- The teacher's Pickup tab splits the class into **Not arrived · Arrived · Picked up** (counts from the API), with **Needs attention** kept above the lists.
- The parent's **My code** tab is gone. The pass (P08) opens after “I’m at school”; opened earlier, it shows “It shows when you’re at school.” with an **I’m at school** button. So a family can't be scanned while still “Not arrived”. (Q25, Q26, Xiping 2026-11-30)

### Step 7 · Late by time: Sofia at 3:35 PM (teacher; presenter taps “Jump to 3:35 PM”)

**Shows (teacher):** Sofia's item **rings**:
- The card moves to the top of Needs attention and “vibrates” **on screen**: a short bounce and shake, then a soft honey glow that pulses around it, like the highlight a map search puts on the person you searched for (the avatar glows too). The phone itself never vibrates.
- A banner shows on whichever tab is open: “Sofia R.’s mom is due now · North gate”.
- If two families picked the same late time, their items ring together under **one** banner (for example “2 late pickups now: Sofia R., Ava W.”), each with its own card.

**Does:** swipe the card (or tap the buttons under it _(suggestion)_):
- **Swipe right · I’m ready**: the item clears, and Ms. Chen brings Sofia to the gate. **The parent gets no message** (like a regular pickup).
- **Swipe left · 5 more minutes**: the parent gets “Ms. Chen is busy right now and will bring Sofia to the gate in 5 minutes.” The item goes quiet and **rings again 5 minutes later**.

For the demo, swipe left once (show Elena's phone getting the message), tap **+5 min**, then swipe right. Elena's phone still has no code. She taps **I’m at school** at the gate, like every family: Sofia joins **Arrived** and Elena's code opens. Then scan → Confirm handoff → Picked up.

_What changes:_
- Ringing (on-screen bounce + glow + banner) and the swipe card. It reuses the `GuardianMatch` swipe feel, where right is the positive choice.
- The time trigger only rings Ms. Chen's card. It doesn't add Sofia to Arrived or give Elena a code. (Q27: no)

### Step 8 · Late by location: Oliver after school (teacher; presenter taps “Claire enters the school zone”)

**Shows (teacher):**
- Oliver's item rings the same way: “Claire Martin is near school · Oliver M.”
- The zone trigger only rings the card. Oliver stays in **Not arrived**, and Claire has no code yet.

**Does:** swipe right (Ms. Chen gets Oliver ready) → on the parent phone, sign in as Claire and tap **I’m at school** → Oliver joins **Arrived** and Claire's code opens → scan her pass → Confirm handoff → Oliver is **Picked up**. Claire's phone shows “Together again.” and that location sharing has ended.

_What changes:_
- A school-zone geofence for “not sure” families only, and only after they allow location for this pickup.
- In the demo it is fired from the director, because both phones are in the same room. (Q28)

### Step 9 · Wrap-up (either phone)

- Teacher: Pickup history lists today's handoffs, latest first. Alerts shows the day's activity.
- Parent (any account that was picked up): Pickup history → receipt “Safely together.”

## 5. Rules for the new pieces

**Late pickup item (teacher Needs attention).**
- It is created when a parent sends a late update: a set time, or “not sure”.
- Its states are **waiting** (quiet) → **ringing** (time reached, or parent entered the school zone; ringing never adds the child to Arrived) → **snoozed 5 min** (swiped left) → ringing again, or **done** (swiped right, or the child is picked up).
- A reply never clears it. Only “I’m ready” or the handoff does.
- Items that start ringing in the same minute share one banner.
- **Never compute this in the UI:** the API returns each item's state, its ring time and the merged banner.

**Swipe card.**
- Right = **I’m ready** (no message to the parent). Left = **5 more minutes** (the parent is told, and the item rings again in 5 minutes).
- There are always buttons too, for accessibility and for people who don't swipe _(suggestion)_.
- **Ringing is visual only**: the card bounces and glows on screen, reusing the campus map's search-highlight glow. No `navigator.vibrate` and no sound.
- Reduced motion: no bounce, shake or pulsing glow, but the card keeps a still honey glow and edge, plus the banner.

**Queues on the teacher's Pickup tab.**
- **Not arrived + Arrived + Picked up = class size.** Needs attention is a separate list of items that need the teacher, and a child can be in it and in one queue at the same time.
- A child enters Arrived only when the parent taps **I’m at school** (late families too). Arrived is ordered by arrival time.
- **Pickup code.** It exists only while the family is in Arrived: the API refuses `getPass` before check-in (`NOT_CHECKED_IN`). The parent app has no “My code” tab; “I’m at school” opens the pass.
- Only **Confirm handoff** moves a child to Picked up.

**Parent pop-up.**
- Shown on sign-in for unread class announcements only.
- Reading the announcement clears it. It is never shown for private messages, which already have the Chat dot.

## 6. What stays as it is, and what goes

- **Stays:** scanning and the handoff (T05–T08), the campus map (T11–T14), history and receipts, the pickup pass, private chat, offline behaviour.
- **Leaves the demo path:** the location-sharing trip for regular pickups (P02–P04 and P13–P15, where the parent shares location on the way). Its pieces are reused for the “not sure” consent. Whether these screens leave the app or stay behind “Trip options” is Q29.
- **Replaced:** the teacher's approaching sheet with Wait 2/5 min and a custom text (T19/T09/T10) becomes the swipe card with a fixed 5 minutes.

## 7. Build order once approved

1. Demo server and the `fetch` client (§1). Everything else depends on two phones staying in sync.
2. Backend: parent accounts, the official demo seed, “I’m at school”, late items with triggers, the Arrived queue, the director controls, and `npm test` coverage for each.
3. Teacher: split queues, late items with preset replies, ringing, the swipe card, the dismissal-update preset.
4. Parent: account picker, sign-in pop-up, Running late? changes, “not sure” consent.
5. One Playwright test that plays this whole script with two browser contexts, plus a printable one-page presenter script.
