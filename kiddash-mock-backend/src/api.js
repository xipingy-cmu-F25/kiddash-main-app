// Fake Kiddash backend. Every call is async, waits a short "network" delay,
// reads/writes the localStorage store, and returns plain JSON objects shaped
// for the screens in the Figma file. Swap this module for real fetch() calls later.

import { createStore } from './store.js';
import { SCENARIOS, at } from './seed.js';
import { formatTime, formatRelative, formatDayTime, formatDuration } from './format.js';

export class ApiError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code; // OFFLINE | NOT_FOUND | LOCATION_DENIED | MESSAGE_NOT_SENT | ALREADY_PICKED_UP | INVALID_STATE | SUMMARY_UNAVAILABLE
    this.details = details;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const uid = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const ACTIVE_STAGES = ['approaching', 'arrived'];

export function createKiddashApi({ storage, scenario, teacherId = 'staff_chen', guardianId = 'g_david_han' } = {}) {
  const db = createStore({ storage, scenario });
  const S = () => db.get();

  // ---------- clock ----------
  const now = () => {
    const c = S().clock;
    return new Date(new Date(c.demoAnchor).getTime() + (Date.now() - c.realAnchor)).toISOString();
  };
  const isToday = (iso) => iso && new Date(iso).toDateString() === new Date(now()).toDateString();

  // ---------- transport ----------
  async function call(fn, { allowOffline = false, latency } = {}) {
    await sleep(latency ?? S().settings.latencyMs);
    if (S().settings.offline && !allowOffline) {
      throw new ApiError('OFFLINE', 'Connection unavailable', { lastSyncAt: S().lastSyncAt, lastSyncLabel: formatTime(S().lastSyncAt) });
    }
    return clone(await fn());
  }
  const mutate = (fn) => db.update((s) => { const r = fn(s); s.lastSyncAt = now(); return r; });

  // ---------- lookups ----------
  const find = (list, id, what) => {
    const item = S()[list].find((x) => x.id === id);
    if (!item) throw new ApiError('NOT_FOUND', `${what ?? list} "${id}" not found`);
    return item;
  };
  const student = (id) => find('students', id, 'Student');
  const guardian = (id) => find('guardians', id, 'Guardian');
  const staff = (id) => find('staff', id, 'Staff');
  const location = (id) => find('locations', id, 'Location');
  const klass = (id) => find('classes', id, 'Class');
  const personName = (id) => (id.startsWith('staff_') ? staff(id).name : guardian(id).name);
  const activeTrip = (studentId) => S().trips.find((t) => t.studentId === studentId && t.status === 'active') ?? null;
  const pickupToday = (studentId) => S().pickups.find((p) => p.studentId === studentId && isToday(p.at)) ?? null;
  const privateConv = (studentId) => S().conversations.find((c) => c.type === 'private' && c.studentId === studentId);
  const classStudents = (classId) => S().students.filter((s) => s.classId === classId);
  const messagesIn = (convId) => S().messages.filter((m) => m.conversationId === convId).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
  const unreadFor = (convId, userId) => messagesIn(convId).filter((m) => m.senderId !== userId && !m.readBy[userId] && m.status === 'delivered');
  const logEvent = (s, type, studentId, text) => s.events.push({ id: uid('evt'), type, studentId, text, at: now() });

  // ---------- view builders ----------
  const guardianView = (g, studentId) => ({
    id: g.id, name: g.name, firstName: g.firstName, initials: g.initials, relation: g.relation, avatarUrl: g.avatarUrl,
    approved: studentId ? g.approvedFor.includes(studentId) : undefined,
    label: `${g.name} · ${g.relation}`,
  });

  const tripView = (t) => t && ({
    id: t.id, studentId: t.studentId, mode: t.mode, status: t.status, stage: t.stage,
    etaMinutes: t.etaMinutes, sharingLocation: t.mode === 'sharing' && t.status === 'active',
    startedAt: t.startedAt, arrivedAt: t.arrivedAt, endedAt: t.endedAt,
    arrivedLabel: formatTime(t.arrivedAt),
    teacherReply: t.teacherReply,
    guardian: guardianView(guardian(t.guardianId), t.studentId),
  });

  function locationView(stu) {
    if (!stu.location) return null;
    const loc = location(stu.location.locationId);
    const withStaff = stu.location.withStaffId ? staff(stu.location.withStaffId).name : null;
    return {
      id: loc.id, name: loc.shortName, withStaff,
      text: withStaff ? `${loc.shortName} · With ${withStaff}` : loc.shortName,
      reportedBy: staff(stu.location.reportedBy).name,
      reportedAt: stu.location.reportedAt,
      reportedLabel: formatTime(stu.location.reportedAt),
      // Whole minutes since the report, on the demo clock (T11 fades reports 10+ min old).
      ageMinutes: Math.max(0, Math.floor((Date.parse(now()) - Date.parse(stu.location.reportedAt)) / 60000)),
    };
  }

  // T03 row subtitle: "Classroom · No update" / "Playground · Parent here" / "Classroom · New message"
  function statusLine(stu) {
    const where = stu.location ? location(stu.location.locationId).shortName : 'Picked up';
    const trip = activeTrip(stu.id);
    const conv = privateConv(stu.id);
    if (trip?.stage === 'arrived') return `${where} · Parent here`;
    if (trip?.stage === 'approaching') return `${where} · Parent ${trip.etaMinutes} min away`;
    if (conv && unreadFor(conv.id, teacherId).length) return `${where} · New message`;
    if (trip?.stage === 'on_the_way') return `${where} · Parent on the way`;
    return `${where} · No update`;
  }

  function studentView(stu) {
    return {
      id: stu.id, firstName: stu.firstName, lastName: stu.lastName, displayName: stu.displayName,
      initials: stu.initials, avatarUrl: stu.avatarUrl, classId: stu.classId, className: klass(stu.classId).name,
      status: stu.status, location: locationView(stu), statusLine: statusLine(stu),
    };
  }

  function messageView(m, viewerId) {
    return {
      id: m.id, conversationId: m.conversationId, text: m.text, kind: m.kind, status: m.status,
      senderId: m.senderId, senderName: personName(m.senderId), mine: m.senderId === viewerId,
      sentAt: m.sentAt, timeLabel: formatTime(m.sentAt), relativeLabel: formatRelative(m.sentAt, now()),
      readAt: m.readBy[viewerId] ?? null, pickupChange: m.pickupChange,
    };
  }

  function pickupView(p) {
    const g = guardian(p.guardianId);
    return {
      id: p.id, at: p.at, timeLabel: formatTime(p.at), dayTimeLabel: formatDayTime(p.at, now()),
      student: studentView(student(p.studentId)), guardian: guardianView(g, p.studentId),
      confirmedBy: staff(p.confirmedBy).name, gate: location(p.gateId).name,
      identityCheck: 'Approved pickup pass + teacher check',
      line: `${g.relation} · ${g.name} · ${formatTime(p.at)}`, // T04 row
    };
  }

  function planView(stu) {
    const trip = activeTrip(stu.id);
    const pu = pickupToday(stu.id);
    let statusText = 'No update yet.';
    if (pu) statusText = `Picked up at ${formatTime(pu.at)}.`;
    else if (trip?.stage === 'arrived') statusText = 'Parent has arrived.';
    else if (trip?.stage === 'approaching') statusText = `Parent is about ${trip.etaMinutes} min away.`;
    else if (trip?.stage === 'on_the_way') statusText = 'Parent is on the way.';
    else if (stu.plan.expectedAt) statusText = `Expected arrival: ${formatTime(stu.plan.expectedAt)}`;
    return {
      gate: location(stu.plan.gateId).name, scheduledAt: stu.plan.scheduledAt, scheduledLabel: formatTime(stu.plan.scheduledAt),
      expectedAt: stu.plan.expectedAt, expectedLabel: formatTime(stu.plan.expectedAt), note: stu.plan.note, statusText,
    };
  }

  function attentionFor(stu) {
    if (stu.status !== 'at_school') return null;
    const trip = activeTrip(stu.id);
    const conv = privateConv(stu.id);
    const unread = conv ? unreadFor(conv.id, teacherId) : [];
    const last = unread[unread.length - 1];
    const needsReply = trip && ACTIVE_STAGES.includes(trip.stage) && (!trip.teacherReply || trip.teacherReply.at < trip.stageChangedAt);
    if (!needsReply && !last) return null;
    const g = trip ? guardian(trip.guardianId) : last ? guardian(last.senderId) : null;
    const base = { student: studentView(stu), guardian: g && guardianView(g, stu.id), conversationId: conv?.id, tripId: trip?.id ?? null, quote: last?.text ?? null };
    if (needsReply && trip.stage === 'arrived') {
      return { ...base, kind: 'arrived', at: trip.arrivedAt, label: `${g.relation} arrived · ${formatRelative(trip.arrivedAt, now())}`, detail: `At the ${location(stu.plan.gateId).name} · ${formatTime(trip.arrivedAt)}`, canReplyReady: true };
    }
    if (needsReply) {
      return { ...base, kind: 'approaching', at: trip.stageChangedAt, label: 'Approaching', detail: `About ${trip.etaMinutes} min · ${location(stu.plan.gateId).name}`, canReplyReady: true };
    }
    return { ...base, kind: 'message', at: last.sentAt, label: `New message · ${formatRelative(last.sentAt, now())}`, detail: null, canReplyReady: false };
  }

  function arrivalQueue(classId) {
    return S().trips
      .filter((t) => t.status === 'active' && t.stage === 'arrived' && student(t.studentId).classId === classId && student(t.studentId).status === 'at_school')
      .sort((a, b) => a.arrivedAt.localeCompare(b.arrivedAt))
      .map((t, i) => ({ position: i + 1, tripId: t.id, student: studentView(student(t.studentId)), guardian: guardianView(guardian(t.guardianId), t.studentId), arrivedAt: t.arrivedAt, timeLabel: formatTime(t.arrivedAt), waitingSince: `Waiting since ${formatTime(t.arrivedAt)}` }));
  }

  function countsFor(classId) {
    const list = classStudents(classId);
    const remaining = list.filter((s) => s.status === 'at_school');
    return {
      attention: remaining.filter((s) => attentionFor(s)).length,
      pickedUp: list.filter((s) => pickupToday(s.id)).length,
      remaining: remaining.length,
    };
  }

  function passStatus(p) {
    if (p.revoked) return 'revoked';
    return p.expiresAt < now() ? 'expired' : 'active';
  }
  const qrPayload = (p) => `kiddash-demo://pass/${p.code}`;

  // Messages can fail when "offline": the draft is kept with status 'failed' (P26 / E10).
  async function postMessage(conversationId, senderId, text, extra = {}) {
    if (!text?.trim()) throw new ApiError('INVALID_STATE', 'Message is empty');
    find('conversations', conversationId, 'Conversation');
    return call(() => {
      const offline = S().settings.offline;
      const m = mutate((s) => {
        const msg = { id: uid('msg'), conversationId, senderId, sentAt: now(), text: text.trim(), status: offline ? 'failed' : 'delivered', kind: 'text', pickupChange: null, readBy: { [senderId]: now() }, ...extra };
        s.messages.push(msg);
        if (!offline && msg.pickupChange?.type === 'late') {
          const conv = s.conversations.find((c) => c.id === conversationId);
          s.students.find((x) => x.id === conv.studentId).plan.expectedAt = msg.pickupChange.expectedAt;
        }
        return msg;
      });
      if (offline) throw new ApiError('MESSAGE_NOT_SENT', 'Your update didn’t send.', { message: messageView(m, senderId) });
      return messageView(m, senderId);
    }, { allowOffline: true });
  }

  function conversationView(conv, viewerId, { withMessages = false } = {}) {
    const msgs = messagesIn(conv.id).filter((m) => m.status === 'delivered' || m.senderId === viewerId);
    const last = msgs[msgs.length - 1];
    const stu = conv.studentId ? student(conv.studentId) : null;
    const familyCount = conv.type === 'class' ? new Set(classStudents(conv.classId).map((s) => s.familyId)).size : undefined;
    return {
      id: conv.id, type: conv.type, title: conv.title, classId: conv.classId,
      student: stu && studentView(stu),
      guardians: stu ? stu.guardianIds.map((id) => guardianView(guardian(id), stu.id)) : [],
      familyCount, subtitle: conv.type === 'class' ? `${familyCount} families · Class announcements` : `Private conversation`,
      unread: unreadFor(conv.id, viewerId).length,
      lastMessage: last ? messageView(last, viewerId) : null,
      plan: stu ? planView(stu) : null,
      messages: withMessages ? msgs.map((m) => messageView(m, viewerId)) : undefined,
    };
  }

  function markRead(convId, userId) {
    const unread = unreadFor(convId, userId);
    if (!unread.length) return; // avoid writes (and re-render loops) when nothing changed
    db.update((s) => { for (const m of s.messages) if (m.conversationId === convId && !m.readBy[userId]) m.readBy[userId] = now(); });
  }

  // ======================================================================
  // Teacher API  (T01–T24, E01–E06, E09)
  // ======================================================================
  const teacher = {
    me: () => call(() => ({ ...staff(teacherId), classes: S().classes.filter((c) => c.teacherId === teacherId) })),

    /** T01 / T19 / E05: counts, "Needs attention" cards and the gate queue. */
    getPickupBoard: (classId = 'cls_g2') => call(() => {
      const attention = classStudents(classId).map(attentionFor).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
      const queue = arrivalQueue(classId);
      return { class: klass(classId), counts: countsFor(classId), attention, arrivalQueue: queue, atGateCount: queue.length, nextInQueue: queue[0] ?? null, lastSyncAt: S().lastSyncAt };
    }),

    /** T02: families at the gate, in arrival order. */
    getArrivalQueue: (classId = 'cls_g2') => call(() => ({ gate: location(klass(classId).gateId).name, families: arrivalQueue(classId) })),

    /** T03: children still at school. */
    getRemainingStudents: (classId = 'cls_g2') => call(() =>
      classStudents(classId).filter((s) => s.status === 'at_school').sort((a, b) => a.firstName.localeCompare(b.firstName)).map(studentView)),

    /** E01 / T12: search by first or last name. Empty `results` = "No matches". */
    searchStudents: (query, { classId = 'cls_g2', includePickedUp = false } = {}) => call(() => {
      const q = (query ?? '').trim().toLowerCase();
      const results = !q ? [] : classStudents(classId)
        .filter((s) => includePickedUp || s.status === 'at_school')
        .filter((s) => s.firstName.toLowerCase().startsWith(q) || s.lastName.toLowerCase().startsWith(q) || `${s.firstName} ${s.lastName}`.toLowerCase().startsWith(q))
        .map(studentView);
      return { query, total: results.length, results };
    }),

    /** T14: student details. */
    getStudent: (studentId) => call(() => {
      const stu = student(studentId);
      const trip = activeTrip(studentId);
      const pickupGuardian = guardian(trip?.guardianId ?? stu.guardianIds[0]);
      const pu = pickupToday(studentId);
      return {
        student: studentView(stu),
        guardians: stu.guardianIds.map((id) => guardianView(guardian(id), studentId)),
        pickupToday: guardianView(pickupGuardian, studentId),
        plan: planView(stu), trip: tripView(trip), pickup: pu && pickupView(pu),
        conversationId: privateConv(studentId)?.id,
      };
    }),

    /** T04 + T21: today's handoffs, latest first. Use offset/limit for "View earlier 8 pickups". */
    getPickupHistory: ({ classId = 'cls_g2', query = '', offset = 0, limit = 50 } = {}) => call(() => {
      const q = query.trim().toLowerCase();
      const all = S().pickups
        .filter((p) => isToday(p.at) && student(p.studentId).classId === classId)
        .filter((p) => !q || student(p.studentId).firstName.toLowerCase().includes(q) || guardian(p.guardianId).name.toLowerCase().includes(q))
        .sort((a, b) => b.at.localeCompare(a.at));
      return { total: all.length, offset, records: all.slice(offset, offset + limit).map(pickupView) };
    }),

    getPickupRecord: (pickupId) => call(() => pickupView(find('pickups', pickupId, 'Pickup'))),

    /** T11 / T13: area totals from the latest staff reports (not live GPS). */
    getCampusMap: (classId = 'cls_g2') => call(() => {
      const here = classStudents(classId).filter((s) => s.status === 'at_school');
      const areas = S().locations.filter((l) => l.kind !== 'gate').map((l) => {
        const kids = here.filter((s) => s.location?.locationId === l.id);
        return { id: l.id, name: l.name, count: kids.length, students: kids.map(studentView) };
      });
      const lastReportAt = here.map((s) => s.location?.reportedAt).filter(Boolean).sort().pop() ?? null;
      const families = arrivalQueue(classId);
      const gate = location(klass(classId).gateId);
      return { class: klass(classId), total: here.length, areas, atGateCount: families.length, gate: { id: gate.id, name: gate.name, families }, lastReportAt, lastReportLabel: formatTime(lastReportAt) };
    }),

    reportLocation: (studentId, locationId) => call(() => {
      location(locationId);
      mutate((s) => { s.students.find((x) => x.id === studentId).location = { locationId, withStaffId: teacherId, reportedBy: teacherId, reportedAt: now() }; });
      return studentView(student(studentId));
    }),

    /** T15: class channels + private pickup conversations. */
    getConversations: () => call(() => {
      const mine = S().classes.filter((c) => c.teacherId === teacherId).map((c) => c.id);
      const convs = S().conversations.filter((c) => mine.includes(c.classId));
      const priv = convs.filter((c) => c.type === 'private' && messagesIn(c.id).some((m) => isToday(m.sentAt) && m.senderId.startsWith('g_')))
        .map((c) => conversationView(c, teacherId)).sort((a, b) => b.lastMessage.sentAt.localeCompare(a.lastMessage.sentAt));
      const changes = summaryItems('cls_g2');
      return {
        atAGlance: { changeCount: changes.length, since: at('14:30', new Date(now())), sinceLabel: formatTime(at('14:30', new Date(now()))) },
        classes: convs.filter((c) => c.type === 'class').map((c) => conversationView(c, teacherId)),
        pickupConversations: priv,
      };
    }),

    /** T16 / T18 / T22 / T23 / T24. Opening a conversation marks it read (clears "New message"). */
    getConversation: (conversationId, { markAsRead = true } = {}) => call(() => {
      const conv = find('conversations', conversationId, 'Conversation');
      const view = conversationView(conv, teacherId, { withMessages: true });
      if (markAsRead) markRead(conversationId, teacherId);
      return view;
    }),

    sendMessage: (conversationId, text) => postMessage(conversationId, teacherId, text),

    /**
     * T19 → T20 ("Ready →") or T09 → T10 ("← Wait").
     * reply: { type: 'ready' } or { type: 'wait', minutes, text? }
     */
    replyToArrival: (studentId, reply = { type: 'ready' }) => call(() => {
      const trip = activeTrip(studentId);
      if (!trip) throw new ApiError('INVALID_STATE', 'No active pickup trip for this student');
      const stu = student(studentId);
      const gate = location(stu.plan.gateId).name;
      const minutes = reply.type === 'wait' ? reply.minutes ?? 5 : null;
      const text = reply.text ?? (reply.type === 'wait'
        ? `${stu.firstName} isn’t quite ready. Please wait at the ${gate} — I need about ${minutes} more minutes.`
        : trip.stage === 'arrived' ? `Got it! I’m getting ${stu.firstName} ready for you.` : `I’m bringing ${stu.firstName} to the ${gate}.`);
      const conv = privateConv(studentId);
      const result = mutate((s) => {
        const t = s.trips.find((x) => x.id === trip.id);
        t.teacherReply = { type: reply.type, minutes, at: now() };
        const msg = { id: uid('msg'), conversationId: conv.id, senderId: teacherId, sentAt: now(), text, status: 'delivered', kind: 'teacher_reply', pickupChange: null, readBy: { [teacherId]: now() } };
        s.messages.push(msg);
        for (const m of s.messages) if (m.conversationId === conv.id && !m.readBy[teacherId]) m.readBy[teacherId] = now();
        logEvent(s, `reply_${reply.type}`, studentId, reply.type === 'wait' ? `Asked ${guardian(t.guardianId).firstName} to wait ${minutes} min` : `Getting ${stu.firstName} ready`);
        return { trip: t, msg };
      });
      return { trip: tripView(result.trip), message: messageView(result.msg, teacherId), notified: guardian(trip.guardianId).name };
    }),

    /** T17 / E09: "AI summary" built only from real messages that carry a pickupChange. Slower on purpose. */
    getPickupSummary: (classId = 'cls_g2') => call(() => {
      if (!S().settings.summaryAvailable) throw new ApiError('SUMMARY_UNAVAILABLE', 'Summary unavailable. Show the original messages instead.');
      return { updatedAt: now(), updatedLabel: formatTime(now()), items: summaryItems(classId), disclaimer: 'AI summaries never change pickup authorization.' };
    }, { latency: 1200 }),

    /** T05 → T05a. Accepts the pass code or the full QR payload. */
    scanPass: (codeOrQr) => call(() => {
      const code = String(codeOrQr ?? '').trim().replace(/^kiddash-demo:\/\/pass\//, '').toUpperCase();
      const pass = S().passes.find((p) => p.code === code);
      if (!pass) return { result: 'invalid' };
      const stu = student(pass.studentId);
      const g = guardian(pass.guardianId);
      const base = { student: studentView(stu), guardian: guardianView(g, stu.id) };
      const pu = pickupToday(stu.id);
      if (pu) return { result: 'already_picked_up', ...base, pickup: pickupView(pu) }; // E06
      if (passStatus(pass) !== 'active') return { result: 'expired', ...base }; // E03
      if (!g.approvedFor.includes(stu.id)) return { result: 'not_approved', ...base };
      const v = mutate((s) => {
        const rec = { id: uid('ver'), passId: pass.id, studentId: stu.id, guardianId: g.id, status: 'pending', createdAt: now() };
        s.verifications.push(rec);
        return rec;
      });
      return { result: 'verified', verificationId: v.id, ...base };
    }),

    /** T05b ("Matches →") / T05c → T08 ("Doesn’t match"). */
    confirmIdentity: (verificationId, matches) => call(() => {
      const v = mutate((s) => {
        const rec = s.verifications.find((x) => x.id === verificationId);
        if (!rec) throw new ApiError('NOT_FOUND', 'Verification not found');
        rec.status = matches ? 'matched' : 'mismatch';
        rec.decidedAt = now();
        if (!matches) logEvent(s, 'identity_mismatch', rec.studentId, 'Person did not match the pickup pass');
        return rec;
      });
      return matches
        ? { status: 'matched', next: 'confirm_handoff' }
        : { status: 'mismatch', pickupRecorded: false, office: S().school.office, guidance: `Keep ${student(v.studentId).firstName} with you while the school checks.` };
    }),

    /** T06 → T07. Errors with ALREADY_PICKED_UP (E06) instead of creating a duplicate. */
    confirmHandoff: (verificationId) => call(() => {
      const v = S().verifications.find((x) => x.id === verificationId);
      if (!v) throw new ApiError('NOT_FOUND', 'Verification not found');
      if (v.status !== 'matched') throw new ApiError('INVALID_STATE', 'Identity has not been confirmed');
      const existing = pickupToday(v.studentId);
      if (existing) throw new ApiError('ALREADY_PICKED_UP', 'Already recorded', { pickup: pickupView(existing) });
      const pu = mutate((s) => {
        const rec = { id: uid('pu'), studentId: v.studentId, guardianId: v.guardianId, confirmedBy: teacherId, gateId: student(v.studentId).plan.gateId, at: now(), method: 'pass_and_teacher_check', verificationId };
        s.pickups.push(rec);
        const stu = s.students.find((x) => x.id === v.studentId);
        stu.status = 'picked_up';
        stu.location = null;
        for (const t of s.trips) if (t.studentId === v.studentId && t.status === 'active') Object.assign(t, { status: 'completed', endedAt: now() });
        s.verifications.find((x) => x.id === verificationId).status = 'completed';
        logEvent(s, 'handoff', v.studentId, `${stu.displayName} picked up by ${guardian(v.guardianId).name}`);
        return rec;
      });
      const classId = student(v.studentId).classId;
      return { pickup: pickupView(pu), counts: countsFor(classId), nextInQueue: arrivalQueue(classId)[0] ?? null, locationSharingEnded: true };
    }),

    /** Alerts tab: open attention items plus a recent activity log. */
    getAlerts: (classId = 'cls_g2') => call(() => ({
      attention: classStudents(classId).map(attentionFor).filter(Boolean),
      events: [...S().events].reverse().slice(0, 30).map((e) => ({ ...e, timeLabel: formatTime(e.at) })),
    })),
  };

  function summaryItems(classId) {
    return S().messages
      .filter((m) => m.pickupChange && m.status === 'delivered' && isToday(m.sentAt))
      .map((m) => ({ m, conv: S().conversations.find((c) => c.id === m.conversationId) }))
      .filter(({ conv }) => conv.classId === classId && student(conv.studentId).status === 'at_school')
      .sort((a, b) => b.m.sentAt.localeCompare(a.m.sentAt))
      .map(({ m, conv }) => {
        const stu = student(conv.studentId);
        const g = guardian(m.senderId);
        const c = m.pickupChange;
        return {
          student: studentView(stu), type: c.type,
          title: `${stu.displayName} · ${c.type === 'late' ? `${formatDuration(c.minutes)} late` : c.title}`,
          detail: c.type === 'late' ? `${g.firstName} will arrive at about ${formatTime(c.expectedAt)}.` : c.detail,
          source: { messageId: m.id, conversationId: conv.id, senderName: g.firstName, timeLabel: formatTime(m.sentAt), label: `Source: ${g.firstName} · ${formatTime(m.sentAt)}` },
        };
      });
  }

  // ======================================================================
  // Parent API  (P01–P27, E07, E08, E10) — acts as `guardianId` (David Han)
  // ======================================================================
  const me = () => guardian(guardianId);
  const myStudent = (studentId) => {
    const id = studentId ?? me().studentIds[0];
    if (!me().studentIds.includes(id)) throw new ApiError('NOT_FOUND', 'Not your child');
    return student(id);
  };
  const myTrip = (tripId) => {
    const t = S().trips.find((x) => x.id === tripId && x.guardianId === guardianId);
    if (!t) throw new ApiError('NOT_FOUND', 'Trip not found');
    if (t.status !== 'active') throw new ApiError('INVALID_STATE', 'This trip is no longer active');
    return t;
  };
  const setStage = (tripId, patch, evt) => mutate((s) => {
    const t = s.trips.find((x) => x.id === tripId);
    Object.assign(t, patch, patch.stage ? { stageChangedAt: now() } : {});
    if (evt) logEvent(s, evt.type, t.studentId, evt.text);
    return t;
  });

  /**
   * Which parent screen to show:
   *  not_started → P01 · manual_ready → P11 · on_the_way → P03/P12 · approaching → P04 (P04a/P04b with teacherReply)
   *  arrived → P05 (P06 if teacherReply.type==='wait', P07 if 'ready') · picked_up → P09 · trip_ended → P16
   */
  function parentStage(stu) {
    if (pickupToday(stu.id)) return 'picked_up';
    const trip = activeTrip(stu.id);
    if (!trip) {
      const ended = S().trips.some((t) => t.studentId === stu.id && t.status === 'ended' && isToday(t.endedAt));
      return ended ? 'trip_ended' : 'not_started';
    }
    return trip.stage === 'planned' ? 'manual_ready' : trip.stage;
  }

  const parent = {
    me: () => call(() => ({ ...guardianView(me()), children: me().studentIds.map((id) => studentView(student(id))) })),

    /** P01–P09 / P16: everything the Pickup tab needs. */
    getToday: (studentId) => call(() => {
      const stu = myStudent(studentId);
      const k = klass(stu.classId);
      const trip = activeTrip(stu.id) ?? S().trips.filter((t) => t.studentId === stu.id && isToday(t.startedAt)).sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0] ?? null;
      const conv = privateConv(stu.id);
      const teacherMsgs = messagesIn(conv.id).filter((m) => m.senderId === k.teacherId && trip && m.sentAt >= trip.startedAt);
      const pu = pickupToday(stu.id);
      return {
        stage: parentStage(stu),
        student: { ...studentView(stu), location: null }, // parents never see on-campus location
        teacher: { name: staff(k.teacherId).name, initials: staff(k.teacherId).initials },
        plan: planView(stu),
        trip: tripView(trip),
        teacherReply: trip?.teacherReply ?? null,
        latestTeacherMessage: teacherMsgs.length ? messageView(teacherMsgs[teacherMsgs.length - 1], guardianId) : null,
        pickup: pu && pickupView(pu),
        locationPermission: S().settings.locationPermission,
        conversationId: conv.id,
      };
    }),

    /** P02 → P03 (mode 'sharing') or P11 (mode 'manual'). Sharing fails with LOCATION_DENIED → P10. */
    startTrip: (studentId, { mode = 'sharing' } = {}) => call(() => {
      const stu = myStudent(studentId);
      if (pickupToday(stu.id)) throw new ApiError('ALREADY_PICKED_UP', 'Already picked up today');
      if (mode === 'sharing' && S().settings.locationPermission !== 'granted') throw new ApiError('LOCATION_DENIED', 'Location access wasn’t allowed');
      const existing = activeTrip(stu.id);
      if (existing) return tripView(existing);
      const t = mutate((s) => {
        const trip = {
          id: uid('trip'), studentId: stu.id, guardianId, mode, status: 'active',
          stage: mode === 'sharing' ? 'on_the_way' : 'planned', etaMinutes: mode === 'sharing' ? 8 : null,
          startedAt: now(), headsUpAt: mode === 'sharing' ? now() : null, arrivedAt: null, stageChangedAt: now(), endedAt: null, teacherReply: null,
        };
        s.trips.push(trip);
        logEvent(s, 'trip_started', stu.id, `${me().name} started a pickup trip (${mode})`);
        return trip;
      });
      return tripView(t);
    }),

    /** P11 → P12: manual "I'm on my way". */
    sendOnMyWay: (tripId) => call(() => {
      myTrip(tripId);
      return tripView(setStage(tripId, { stage: 'on_the_way', headsUpAt: now() }, { type: 'on_my_way', text: `${me().name} is on the way` }));
    }),

    /** P03/P04/P12 → P05: "I'm at the North gate". Joins the arrival queue (T02). */
    markArrived: (tripId) => call(() => {
      const t = myTrip(tripId);
      const conv = privateConv(t.studentId);
      const gate = location(student(t.studentId).plan.gateId).name;
      mutate((s) => {
        Object.assign(s.trips.find((x) => x.id === tripId), { stage: 'arrived', etaMinutes: 0, arrivedAt: now(), stageChangedAt: now() });
        s.messages.push({ id: uid('msg'), conversationId: conv.id, senderId: guardianId, sentAt: now(), text: `I’m at the ${gate}.`, status: 'delivered', kind: 'arrival', pickupChange: null, readBy: { [guardianId]: now() } });
        logEvent(s, 'arrived', t.studentId, `${me().name} arrived at the ${gate}`);
      });
      return tripView(activeTrip(t.studentId));
    }),

    /** P15/P16 (P16/P17 in the integrated flow): end trip, stop sharing. Does not cancel authorization. */
    endTrip: (tripId) => call(() => {
      myTrip(tripId);
      return tripView(setStage(tripId, { status: 'ended', endedAt: now() }, { type: 'trip_ended', text: `${me().name} ended the pickup trip` }));
    }),

    /** P08 / P25 / P27: the pickup pass. `status` is 'active' or 'expired'. */
    getPass: (studentId) => call(() => {
      const stu = myStudent(studentId);
      const p = S().passes.find((x) => x.guardianId === guardianId && x.studentId === stu.id);
      return { id: p.id, code: p.code, qrPayload: qrPayload(p), status: passStatus(p), issuedAt: p.issuedAt, expiresAt: p.expiresAt, gate: location(stu.plan.gateId).name, student: studentView(stu), guardian: guardianView(me(), stu.id) };
    }),

    /** E07 / P27: issue a fresh pass (same approval, new code). */
    refreshPass: (studentId) => call(() => {
      const stu = myStudent(studentId);
      mutate((s) => {
        const p = s.passes.find((x) => x.guardianId === guardianId && x.studentId === stu.id);
        const n = Number(p.code.split('-').pop()) + 1;
        Object.assign(p, { code: p.code.replace(/-\d+$/, `-${n}`), issuedAt: now(), expiresAt: new Date(Date.parse(now()) + 45 * 60000).toISOString(), revoked: false });
      });
      return parent.getPass(stu.id);
    }, { latency: 0 }),

    /** P10/P20 → P11/P21/P22: "I'll be 20 minutes late today…". Fails with MESSAGE_NOT_SENT when offline (P26/E10). */
    sendLateUpdate: (studentId, minutes = 20) => {
      const stu = myStudent(studentId);
      const expectedAt = new Date(Date.parse(stu.plan.scheduledAt) + minutes * 60000).toISOString();
      const text = `I’ll be ${formatDuration(minutes)} late today. I expect to arrive at ${formatTime(expectedAt)}.`;
      return postMessage(privateConv(stu.id).id, guardianId, text, { pickupChange: { type: 'late', minutes, expectedAt } });
    },

    /** P26 "Try sending again". */
    retryMessage: (messageId) => call(() => {
      const m = S().messages.find((x) => x.id === messageId && x.senderId === guardianId);
      if (!m) throw new ApiError('NOT_FOUND', 'Message not found');
      if (S().settings.offline) throw new ApiError('MESSAGE_NOT_SENT', 'Still offline', { message: messageView(m, guardianId) });
      mutate((s) => {
        const msg = s.messages.find((x) => x.id === messageId);
        Object.assign(msg, { status: 'delivered', sentAt: now() });
        if (msg.pickupChange?.type === 'late') {
          const conv = s.conversations.find((c) => c.id === msg.conversationId);
          s.students.find((x) => x.id === conv.studentId).plan.expectedAt = msg.pickupChange.expectedAt;
        }
      });
      return messageView(S().messages.find((x) => x.id === messageId), guardianId);
    }, { allowOffline: true }),

    /** P12/P17: class announcements + the private thread with the teacher. */
    getConversations: () => call(() => {
      const kids = me().studentIds.map(student);
      const convs = S().conversations.filter((c) => (c.type === 'class' && kids.some((k) => k.classId === c.classId)) || (c.type === 'private' && c.participantIds.includes(guardianId)));
      return {
        classes: convs.filter((c) => c.type === 'class').map((c) => conversationView(c, guardianId)),
        private: convs.filter((c) => c.type === 'private').map((c) => ({ ...conversationView(c, guardianId), teacher: staff(klass(c.classId).teacherId).name })),
      };
    }),

    getConversation: (conversationId, { markAsRead = true } = {}) => call(() => {
      const conv = find('conversations', conversationId, 'Conversation');
      if (conv.type === 'private' && !conv.participantIds.includes(guardianId)) throw new ApiError('NOT_FOUND', 'Conversation not found');
      const view = conversationView(conv, guardianId, { withMessages: true });
      if (markAsRead) markRead(conversationId, guardianId);
      return view;
    }),

    sendMessage: (conversationId, text) => {
      const conv = S().conversations.find((c) => c.id === conversationId);
      if (conv?.type === 'class') return Promise.reject(new ApiError('INVALID_STATE', 'Parents reply to the teacher privately'));
      return postMessage(conversationId, guardianId, text);
    },

    /** P23: confirmed handoffs, latest first (today + earlier days). */
    getPickupHistory: (studentId) => call(() => {
      const stu = myStudent(studentId);
      const records = S().pickups.filter((p) => p.studentId === stu.id).sort((a, b) => b.at.localeCompare(a.at)).map(pickupView);
      return { student: studentView(stu), today: records.filter((r) => isToday(r.at)), earlier: records.filter((r) => !isToday(r.at)) };
    }),

    /** P24 / E08: the receipt for one handoff. */
    getReceipt: (pickupId) => call(() => {
      const p = find('pickups', pickupId, 'Pickup');
      if (!me().studentIds.includes(p.studentId)) throw new ApiError('NOT_FOUND', 'Pickup not found');
      return { ...pickupView(p), locationSharingEnded: true };
    }),
  };

  // ======================================================================
  // Dev controls — synchronous, no latency, never "offline". Wire these to a debug panel.
  // ======================================================================
  const dev = {
    scenarios: () => Object.entries(SCENARIOS).map(([id, s]) => ({ id, label: s.label })),
    reset: (scenarioId = 'teacher-start') => { db.reset(scenarioId); return S().scenario; },
    state: () => clone(S()),
    now,
    settings: () => clone(S().settings),
    setOffline: (offline = true) => db.update((s) => { if (offline && !s.settings.offline) s.lastSyncAt = now(); s.settings.offline = offline; }),
    setLatency: (ms) => db.update((s) => { s.settings.latencyMs = ms; }),
    setLocationPermission: (value = 'denied') => db.update((s) => { s.settings.locationPermission = value; }),
    setSummaryAvailable: (value = false) => db.update((s) => { s.settings.summaryAvailable = value; }),
    /** Jump the demo clock forward (e.g. to let passes expire or "2 min ago" labels age). */
    advanceClock: (minutes) => db.update((s) => { s.clock.demoAnchor = new Date(Date.parse(s.clock.demoAnchor) + minutes * 60000).toISOString(); }),
    /** A staff member reports a student in another area (T11 map hop). Same write as reportLocation. */
    moveStudent: (studentId = 'stu_noah', locationId = 'loc_library') => {
      const stu = student(studentId);
      location(locationId);
      if (stu.status !== 'at_school') throw new ApiError('INVALID_STATE', `${stu.displayName} is not at school`);
      db.update((s) => {
        s.students.find((x) => x.id === studentId).location = { locationId, withStaffId: teacherId, reportedBy: teacherId, reportedAt: now() };
        s.lastSyncAt = now();
      });
    },
    /** Sharing trip gets close: P03 → P04 on the parent side, T19 on the teacher side. */
    simulateApproach: (studentId = 'stu_justin', etaMinutes = 2) => {
      const t = activeTrip(studentId);
      if (!t) throw new ApiError('INVALID_STATE', 'No active trip');
      db.update((s) => {
        Object.assign(s.trips.find((x) => x.id === t.id), { stage: 'approaching', etaMinutes, stageChangedAt: now() });
        logEvent(s, 'approaching', studentId, `${guardian(t.guardianId).name} is about ${etaMinutes} min away`);
      });
    },
    /** E03 / E07: expire a family's pass. */
    expirePass: (studentId = 'stu_justin', gId = guardianId) => db.update((s) => {
      const p = s.passes.find((x) => x.studentId === studentId && x.guardianId === gId);
      p.expiresAt = new Date(Date.parse(now()) - 60000).toISOString();
    }),
    /** Code the teacher scanner would read from the parent's pass screen. */
    passCodeFor: (studentId = 'stu_justin', gId = guardianId) => S().passes.find((x) => x.studentId === studentId && x.guardianId === gId)?.code,
  };

  return { teacher, parent, dev, subscribe: db.subscribe, now };
}
