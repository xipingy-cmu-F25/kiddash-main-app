// Runs the main teacher + parent flows against the mock and checks the numbers match Figma.
// node test/smoke.mjs
import assert from 'node:assert/strict';
import { createKiddashApi, ApiError } from '../src/index.js';

const mem = new Map();
const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
const api = createKiddashApi({ storage });
api.dev.setLatency(0);
const ok = (msg) => console.log('  ✓', msg);

console.log('Teacher start (T01)');
let board = await api.teacher.getPickupBoard();
assert.deepEqual(board.counts, { attention: 2, pickedUp: 12, remaining: 8, arrived: 3, notArrived: 5 });
assert.equal(board.atGateCount, 3);
assert.deepEqual(board.attention.map((a) => [a.student.displayName, a.kind]), [['Justin H.', 'arrived'], ['Sofia R.', 'message']]);
assert.equal(board.attention[0].quote, 'I’m at the North gate.');
ok(`counts ${JSON.stringify(board.counts)}, 3 at gate, cards: ${board.attention.map((a) => a.label).join(' | ')}`);

// Portraits: the four Figma photos, and an AI-generated portrait named after the id for everyone else.
assert.equal(board.attention[0].student.avatarUrl, '/portraits/justin.jpg');
assert.equal(board.attention[0].guardian.avatarUrl, '/portraits/david.jpg');
assert.equal(board.attention[1].student.avatarUrl, '/portraits/sofia.jpg');
ok('portraits for Justin, David and Sofia');

const queue = await api.teacher.getArrivalQueue();
assert.deepEqual(queue.families.map((f) => f.student.displayName), ['Justin H.', 'Noah K.', 'Emma L.']);
ok('T02 arrival order: ' + queue.families.map((f) => `${f.position} ${f.student.displayName} · ${f.guardian.label} · ${f.timeLabel}`).join(', '));

assert.deepEqual(queue.families.map((f) => f.student.avatarUrl), ['/portraits/justin.jpg', '/portraits/noah.jpg', '/portraits/stu_emma.jpg']);

const remaining = await api.teacher.getRemainingStudents();
ok('T03 ' + remaining.map((s) => `${s.displayName} (${s.statusLine})`).join(', '));

const hist = await api.teacher.getPickupHistory({ limit: 4 });
assert.equal(hist.total, 12);
ok('T04 latest: ' + hist.records.map((r) => `${r.student.displayName} ${r.line}`).join(', '));

const map = await api.teacher.getCampusMap();
ok('T11 map: ' + map.areas.map((a) => `${a.name} ${a.count}`).join(', ') + ` · last report ${map.lastReportLabel}`);
assert.equal((await api.teacher.searchStudents('Jusin')).total, 0);
assert.equal((await api.teacher.searchStudents('justin')).results[0].location.text, 'Playground · With Ms. Chen');
ok('E01 "Jusin" → no matches; T12 "justin" → Playground · With Ms. Chen');

const summary = await api.teacher.getPickupSummary();
ok('T17 summary: ' + summary.items.map((i) => `${i.title} — ${i.detail} (${i.source.label})`).join(' | '));

await api.teacher.getConversation('conv_sofia');
board = await api.teacher.getPickupBoard();
assert.equal(board.counts.attention, 1);
ok('opening Sofia’s conversation clears her card → attention 1');

console.log('\nIntegrated flow (parent-start)');
api.dev.reset('parent-start');
let today = await api.parent.getToday();
assert.equal(today.stage, 'not_started');
ok('P01 stage not_started, plan ' + today.plan.gate + ' · ' + today.plan.scheduledLabel);

const trip = await api.parent.startTrip(undefined, { mode: 'sharing' });
assert.equal((await api.parent.getToday()).stage, 'on_the_way');
ok(`P03 trip started, ETA ${trip.etaMinutes} min`);

api.dev.simulateApproach('stu_justin', 2);
board = await api.teacher.getPickupBoard();
const card = board.attention.find((a) => a.student.id === 'stu_justin');
assert.equal(card.kind, 'approaching');
ok(`T19 teacher sees: ${card.label} · ${card.detail}`);

await api.teacher.replyToArrival('stu_justin', { type: 'wait', minutes: 5 });
today = await api.parent.getToday();
assert.equal(today.teacherReply.type, 'wait');
ok('T09/T10 → P04a parent sees: ' + today.latestTeacherMessage.text);

await api.parent.markArrived(trip.id);
today = await api.parent.getToday();
assert.equal(today.stage, 'arrived');
board = await api.teacher.getPickupBoard();
assert.equal(board.attention.find((a) => a.student.id === 'stu_justin').kind, 'arrived');
ok('P05 arrived; T19a teacher card back to "arrived" · queue ' + board.arrivalQueue.map((q) => q.student.displayName).join(', '));

await api.teacher.replyToArrival('stu_justin', { type: 'ready' });
assert.equal((await api.parent.getToday()).teacherReply.type, 'ready');
ok('T20 → P07 parent sees: ' + (await api.parent.getToday()).latestTeacherMessage.text);

const pass = await api.parent.getPass();
assert.equal(pass.status, 'active');
const scan = await api.teacher.scanPass(pass.qrPayload);
assert.equal(scan.result, 'verified');
ok(`P08 pass ${pass.code} → T05a verified: ${scan.student.displayName} → ${scan.guardian.label}`);

await api.teacher.confirmIdentity(scan.verificationId, true);
const done = await api.teacher.confirmHandoff(scan.verificationId);
assert.deepEqual(done.counts, { attention: 1, pickedUp: 13, remaining: 7, arrived: 2, notArrived: 5 }); // Sofia’s unread message remains
ok(`T07 handoff at ${done.pickup.timeLabel}; counts ${JSON.stringify(done.counts)}; next ${done.nextInQueue.student.displayName} · ${done.nextInQueue.waitingSince}`);

today = await api.parent.getToday();
assert.equal(today.stage, 'picked_up');
const receipt = await api.parent.getReceipt(today.pickup.id);
ok(`P09/P24 receipt: ${receipt.guardian.label}, confirmed by ${receipt.confirmedBy}, ${receipt.gate}`);

const again = await api.teacher.scanPass(pass.code);
assert.equal(again.result, 'already_picked_up');
ok('E06 re-scan → already_picked_up');

const ph = await api.parent.getPickupHistory();
ok(`P23 parent history: ${ph.today.length} today, ${ph.earlier.length} earlier`);

console.log('\nErrors and recovery');
api.dev.reset('teacher-start');
api.dev.expirePass('stu_justin');
assert.equal((await api.teacher.scanPass(api.dev.passCodeFor('stu_justin'))).result, 'expired');
const fresh = await api.parent.refreshPass();
assert.equal(fresh.status, 'active');
ok(`E03 expired pass → E07 refreshed to ${fresh.code}`);

const v = await api.teacher.scanPass(fresh.code);
const mismatch = await api.teacher.confirmIdentity(v.verificationId, false);
assert.equal(mismatch.pickupRecorded, false);
await assert.rejects(api.teacher.confirmHandoff(v.verificationId), (e) => e.code === 'INVALID_STATE');
ok('T08 mismatch → handoff refused, office ' + mismatch.office.phone);

api.dev.setLocationPermission('denied');
api.dev.reset('parent-start');
api.dev.setLocationPermission('denied');
await assert.rejects(api.parent.startTrip(undefined, { mode: 'sharing' }), (e) => e.code === 'LOCATION_DENIED');
const manual = await api.parent.startTrip(undefined, { mode: 'manual' });
assert.equal((await api.parent.getToday()).stage, 'manual_ready');
await api.parent.sendOnMyWay(manual.id);
ok('P10 location denied → P11/P12 manual trip ' + (await api.parent.getToday()).stage);
await api.parent.endTrip(manual.id);
assert.equal((await api.parent.getToday()).stage, 'trip_ended');
ok('P15/P16 trip ended');

api.dev.setOffline(true);
let failed;
await assert.rejects(api.parent.sendLateUpdate(undefined, 20), (e) => { failed = e.details.message; return e.code === 'MESSAGE_NOT_SENT'; });
await assert.rejects(api.teacher.getPickupBoard(), (e) => e instanceof ApiError && e.code === 'OFFLINE');
ok(`P26/E10 offline: late update saved as "${failed.status}"; E04 board → OFFLINE`);
api.dev.setOffline(false);
const sent = await api.parent.retryMessage(failed.id);
assert.equal(sent.status, 'delivered');
const s2 = await api.teacher.getPickupSummary();
ok('retry delivered; summary now: ' + s2.items.map((i) => i.title).join(' | '));

api.dev.setSummaryAvailable(false);
await assert.rejects(api.teacher.getPickupSummary(), (e) => e.code === 'SUMMARY_UNAVAILABLE');
ok('E09 summary unavailable → SUMMARY_UNAVAILABLE');

console.log('\nAll checks passed.');
