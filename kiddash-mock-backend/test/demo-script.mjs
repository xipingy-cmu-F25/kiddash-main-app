// Plays the official two-phone demo (docs/demo-scenario.md §4) against the mock, then checks
// that two "phones" stay in sync through the laptop demo server (§1).
// node test/demo-script.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import { createKiddashApi, formatTime } from '../src/index.js';
import { createDemoSync, DEMO_API_BASE } from '../server/demoSync.js';

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};
const ok = (msg) => console.log('  ✓', msg);
const api = createKiddashApi({ storage: memory(), session: memory(), scenario: 'official-demo' });
api.dev.setLatency(0);
const time = () => formatTime(api.now());

console.log('Step 1 · official demo seed, 2:50 PM');
assert.equal(time(), '2:50 PM');
let board = await api.teacher.getPickupBoard();
assert.deepEqual(board.counts, { attention: 0, pickedUp: 0, remaining: 20, arrived: 0, notArrived: 20 });
const map = await api.teacher.getCampusMap();
assert.deepEqual(Object.fromEntries(map.areas.map((a) => [a.name, a.count])), { Classrooms: 7, Library: 4, Gym: 3, Playground: 6 });
assert.equal(board.dismissalUpdate.published, false);
assert.equal(board.dismissalUpdate.text, 'Today’s dismissal is at 3:15 PM at the North gate. Please have your pickup code ready.');
ok(`20 not arrived; map ${map.areas.map((a) => `${a.name} ${a.count}`).join(', ')}`);

const cls = await api.teacher.getConversation(board.dismissalUpdate.conversationId);
assert.equal(cls.messages.length, 0);
assert.deepEqual(cls.presets, { mode: 'fill', label: 'Dismissal update', replies: [board.dismissalUpdate.text] });
await api.teacher.sendMessage(cls.id, cls.presets.replies[0]);
assert.equal((await api.teacher.getPickupBoard()).dismissalUpdate.published, true);
ok('teacher publishes the dismissal update');

console.log('Step 2–3 · parents see the pop-up and send late updates');
const accounts = await api.accounts();
assert.deepEqual(accounts.map((a) => a.name), ['David Han', 'Jordan Kim', 'Alex Li', 'Raj Patel', 'Elena Rossi', 'Claire Martin']);
api.signInAs('g_elena_rossi');
let notice = await api.parent.getNewAnnouncement();
assert.equal(notice.channel, 'Grade 2 Dismissal');
await api.parent.dismissAnnouncement(notice.message.id);
assert.equal(await api.parent.getNewAnnouncement(), null, '“Later” hides it');
api.signInAs('g_elena_rossi');
assert.ok(await api.parent.getNewAnnouncement(), 'back on the next sign-in');
await api.parent.getConversation(notice.conversationId);
assert.equal(await api.parent.getNewAnnouncement(), null, 'reading clears it');
const late = await api.parent.sendLateUpdate(undefined, 20);
assert.equal(late.text, 'I’ll be 20 minutes late today. I expect to arrive at 3:35 PM.');
ok('Elena: pop-up, Later, read; “20 min” → 3:35 PM');

api.signInAs('g_claire_martin');
await api.parent.sendLateUpdate(undefined, { unsure: true });
board = await api.teacher.getPickupBoard();
assert.deepEqual(board.attention.map((a) => [a.student.displayName, a.kind, a.label, a.detail]), [
  ['Oliver M.', 'late', 'Late pickup · Time not set', 'We’ll tell you when Claire is near school'],
  ['Sofia R.', 'late', 'Late pickup · Expected 3:35 PM', 'Rings at 3:35 PM'],
]);
ok('teacher: two quiet late items');

console.log('Step 4 · preset replies keep the items');
const sofiaConv = await api.teacher.getConversation('conv_sofia');
assert.equal(sofiaConv.presets.mode, 'send');
assert.equal(sofiaConv.presets.replies[0], 'Got it, see you at 3:35 PM.');
await api.teacher.sendMessage('conv_sofia', sofiaConv.presets.replies[0]);
await api.teacher.sendMessage('conv_oliver', (await api.teacher.getConversation('conv_oliver')).presets.replies[0]);
board = await api.teacher.getPickupBoard();
assert.equal(board.counts.attention, 2);
assert.deepEqual(board.attention.map((a) => a.detail), ['Rings when Claire is near', 'Rings at 3:35 PM']);
assert.ok(board.attention.every((a) => a.late.replied));
api.signInAs('g_elena_rossi');
assert.equal((await api.parent.getToday()).latestTeacherMessage.text, 'Got it, see you at 3:35 PM.');
ok('items stay after the reply; Elena sees it on the Pickup tab');

console.log('Step 5–6 · dismissal and regular pickups');
api.dev.setClock('15:14');
assert.equal(time(), '3:14 PM');
for (const id of ['g_david_han', 'g_jordan_kim', 'g_alex_li']) {
  api.signInAs(id);
  await assert.rejects(api.parent.getPass(), { code: 'NOT_CHECKED_IN' }, 'no pickup code before “I’m at school”');
  const trip = await api.parent.checkIn();
  assert.equal(trip.stage, 'arrived');
  assert.equal((await api.parent.getToday()).stage, 'arrived');
}
board = await api.teacher.getPickupBoard();
assert.deepEqual(board.queues.arrived.map((q) => q.student.displayName), ['Justin H.', 'Noah K.', 'Emma L.']);
assert.equal(board.counts.attention, 2, 'a regular arrival adds no attention card');
assert.deepEqual([board.counts.notArrived, board.counts.arrived, board.counts.pickedUp], [17, 3, 0]);

/** The parent shows the code that “I’m at school” unlocked; the teacher scans it. */
async function handoff(studentId, guardianId) {
  api.signInAs(guardianId);
  const pass = await api.parent.getPass(studentId);
  const scan = await api.teacher.scanPass(pass.qrPayload);
  assert.equal(scan.result, 'verified');
  await api.teacher.confirmIdentity(scan.verificationId, true);
  return api.teacher.confirmHandoff(scan.verificationId);
}
let done = await handoff('stu_justin', 'g_david_han');
assert.deepEqual([done.counts.notArrived, done.counts.arrived, done.counts.pickedUp], [17, 2, 1]);
api.signInAs('g_david_han');
assert.equal((await api.parent.getToday()).stage, 'picked_up');
await handoff('stu_noah', 'g_jordan_kim');
await handoff('stu_emma', 'g_alex_li');
ok('David, Jordan, Alex check in → Arrived 1-2-3 → handed off; counts 17 / 0 / 3');

console.log('Step 7 · Sofia rings at 3:35 PM');
assert.equal((await api.teacher.getRinging()).count, 0);
api.dev.setClock('15:35');
let ringing = await api.teacher.getRinging();
assert.deepEqual(ringing.banner, 'Sofia R.’s mom is due now · North gate');
board = await api.teacher.getPickupBoard();
assert.equal(board.attention[0].student.displayName, 'Sofia R.', 'ringing item moves to the top');
assert.equal(board.attention[0].late.ringing, true);
await api.teacher.lateSnooze('stu_sofia');
api.signInAs('g_elena_rossi');
assert.equal((await api.parent.getToday()).latestTeacherMessage.text, 'Ms. Chen is busy right now and will bring Sofia to the gate in 5 minutes.');
assert.equal((await api.teacher.getRinging()).count, 0, 'snoozed');
api.dev.advanceClock(5);
assert.equal((await api.teacher.getRinging()).count, 1, 'rings again 5 minutes later');
const before = (await api.parent.getConversation('conv_sofia')).messages.length;
await api.teacher.lateReady('stu_sofia');
assert.equal((await api.parent.getConversation('conv_sofia')).messages.length, before, 'I’m ready sends no message');
board = await api.teacher.getPickupBoard();
assert.ok(!board.attention.some((a) => a.student.id === 'stu_sofia'));
assert.ok(!board.queues.arrived.some((q) => q.student.id === 'stu_sofia'), 'a time trigger alone is not an arrival');
api.signInAs('g_elena_rossi');
await assert.rejects(api.parent.getPass(), { code: 'NOT_CHECKED_IN' }, 'a late parent gets no code from the trigger');
await api.parent.checkIn();
assert.deepEqual((await api.teacher.getPickupBoard()).queues.arrived.map((q) => q.student.displayName), ['Sofia R.']);
await handoff('stu_sofia', 'g_elena_rossi');
ok('banner, 5 more minutes (parent told), rings again, I’m ready (no message), no code until check-in, check-in → Arrived, handoff');

console.log('Step 8 · Claire enters the school zone');
api.dev.enterSchoolZone('stu_oliver');
ringing = await api.teacher.getRinging();
assert.equal(ringing.banner, 'Claire Martin is near school · Oliver M.');
board = await api.teacher.getPickupBoard();
assert.equal(board.attention[0].late.ringing, true, 'the zone trigger rings the late card');
assert.deepEqual(board.queues.arrived, [], 'the zone trigger alone does not join Arrived');
api.signInAs('g_claire_martin');
await assert.rejects(api.parent.getPass(), { code: 'NOT_CHECKED_IN' });
await api.teacher.lateReady('stu_oliver');
await api.parent.checkIn();
board = await api.teacher.getPickupBoard();
assert.deepEqual(board.queues.arrived.map((q) => q.student.displayName), ['Oliver M.'], '“I’m at school” joins Arrived');
done = await handoff('stu_oliver', 'g_claire_martin');
assert.deepEqual([done.counts.notArrived, done.counts.arrived, done.counts.pickedUp], [15, 0, 5]);
api.signInAs('g_claire_martin');
assert.equal((await api.parent.getToday()).stage, 'picked_up');
ok('banner rings (not Arrived, no code), I’m ready, Claire taps “I’m at school” → Arrived, handoff; counts 15 / 0 / 5');

console.log('Step 9 · wrap-up');
const hist = await api.teacher.getPickupHistory();
assert.deepEqual(hist.records.map((r) => r.student.displayName), ['Oliver M.', 'Sofia R.', 'Emma L.', 'Noah K.', 'Justin H.']);
ok('teacher history, latest first');

// ---------------------------------------------------------------------------
console.log('\nTwo phones through the demo server');
let sync = createDemoSync();
const server = http.createServer((req, res) => sync.handle(req, res, () => { res.statusCode = 404; res.end(); }));
await new Promise((r) => server.listen(0, r));
const origin = `http://127.0.0.1:${server.address().port}`;
const realFetch = globalThis.fetch;
globalThis.fetch = (url, init) => realFetch(url.startsWith('/') ? origin + url : url, init);

// Minimal EventSource for Node (browsers have it built in), reconnecting like a browser does.
const sources = [];
let closing = false;
globalThis.EventSource = class {
  constructor(url) {
    this.url = url;
    this.open();
  }
  open() {
    const ctrl = new AbortController();
    sources.push(ctrl);
    realFetch(origin + this.url, { signal: ctrl.signal }).then(async (res) => {
      this.onopen?.();
      const decoder = new TextDecoder();
      let buf = '';
      for await (const chunk of res.body) {
        buf += decoder.decode(chunk, { stream: true });
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const frame = buf.slice(0, i);
          buf = buf.slice(i + 2);
          const data = frame.split('\n').filter((l) => l.startsWith('data: ')).map((l) => l.slice(6)).join('\n');
          if (data) this.onmessage?.({ data });
        }
      }
    }).catch(() => {}).finally(() => {
      if (closing) return;
      this.onerror?.();
      setTimeout(() => this.open(), 50);
    });
  }
};

const remote = { baseUrl: DEMO_API_BASE };
const teacherPhone = createKiddashApi({ storage: memory(), session: memory(), remote });
const parentPhone = createKiddashApi({ storage: memory(), session: memory(), remote });
await Promise.all([teacherPhone.ready, parentPhone.ready]);
teacherPhone.dev.setLatency(0);
const settle = () => new Promise((r) => setTimeout(r, 150));
await settle();
parentPhone.signInAs('g_elena_rossi');
await parentPhone.parent.sendLateUpdate(undefined, 20);
await settle();
board = await teacherPhone.teacher.getPickupBoard();
assert.equal(board.attention[0]?.student.displayName, 'Sofia R.');
ok('a late update on the parent phone shows on the teacher phone');

// Both phones change data at the same moment: neither change is lost.
parentPhone.signInAs('g_david_han');
await Promise.all([teacherPhone.teacher.sendMessage('conv_sofia', 'Got it, see you at 3:35 PM.'), parentPhone.parent.checkIn()]);
await settle();
board = await teacherPhone.teacher.getPickupBoard();
assert.equal(board.counts.arrived, 1);
assert.ok(board.attention[0].late.replied);
assert.equal(sync.get().state.trips.length, 1);
ok('simultaneous changes from both phones are both kept');

teacherPhone.dev.reset('official-demo');
await settle();
assert.equal((await parentPhone.parent.getToday()).stage, 'not_started');
ok('Reset on one phone resets the other');

// The laptop restarts `npm run demo` while both phones keep their tabs open. The new server
// counts versions from 1 again; the phones must still take its data and keep syncing.
for (let i = 0; i < 5; i += 1) await teacherPhone.dev.advanceClock(1);
await settle();
assert.ok(sync.get().version > 3);
sync = createDemoSync();
server.closeAllConnections?.();
await settle();
assert.equal(teacherPhone.syncStatus(), 'connected');
assert.equal(parentPhone.syncStatus(), 'connected');
await teacherPhone.teacher.sendMessage('conv_cls_g2', 'Dismissal today is at Square 2.');
await settle();
parentPhone.signInAs('g_david_han');
const afterRestart = await parentPhone.parent.getNewAnnouncement();
assert.match(afterRestart?.message.text ?? '', /Square 2/);
ok('after the laptop restarts the demo server, a teacher message still reaches the parent');

// Phone clocks disagree (here the teacher phone runs 10 minutes slow). Messages still follow
// the order they were sent in, because both phones run the demo clock on the laptop's time.
const slowTeacher = createKiddashApi({ storage: memory(), session: memory(), remote, clock: () => Date.now() - 10 * 60000 });
await slowTeacher.ready;
await settle();
parentPhone.signInAs('g_elena_rossi');
await parentPhone.parent.sendLateUpdate(undefined, 20);
await settle();
await slowTeacher.teacher.sendMessage('conv_sofia', 'Got it, see you at 3:35 PM.');
await settle();
const thread = (await parentPhone.parent.getConversation('conv_sofia')).messages.map((m) => m.text);
assert.match(thread.at(-2), /20 minutes late/);
assert.equal(thread.at(-1), 'Got it, see you at 3:35 PM.');
assert.ok(Math.abs(Date.parse(slowTeacher.now()) - Date.parse(parentPhone.now())) < 2000);
ok('a phone whose clock is 10 minutes off still shows the same time and message order');

await settle();
closing = true;
for (const s of sources) s.abort();
server.closeAllConnections?.();
server.close();
console.log('\nDemo script passed.');
