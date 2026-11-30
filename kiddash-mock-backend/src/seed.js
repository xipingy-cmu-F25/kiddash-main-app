// Seed data for the Kiddash prototype.
// Every name, time and count here mirrors the Figma screens (T01–T24, P01–P27, E01–E10).
// All people and the school are fictional demo data.

// Bump when the seed's shape or content changes, so browsers holding an older copy re-seed.
// 2: official demo seed. 3: portraits (avatarUrl) for Justin, Sofia, Noah and David.
// 4: messages say “pickup code”, not “pickup pass”. 5: a portrait for every student, guardian and teacher.
export const SCHEMA_VERSION = 5;

/** Today's date at a local "HH:MM" time, as an ISO string. */
export function at(hhmm, base = new Date(), dayOffset = 0) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

const initials = (first, last) => (first[0] + last[0]).toUpperCase();

// Everyone has a photo portrait in the app's public/portraits/ (paths are relative to the app's
// base URL). None shows a real person: these four are from the Figma file, and everyone else has
// an AI-generated face named after their id (see that folder's README for source and licence).
const PORTRAITS = {
  stu_justin: '/portraits/justin.jpg',
  stu_sofia: '/portraits/sofia.jpg',
  stu_noah: '/portraits/noah.jpg',
  g_david_han: '/portraits/david.jpg',
};
const portrait = (id) => PORTRAITS[id] ?? `/portraits/${id}.jpg`;

// [first, last, location, guardians[[first,last,relation]], pickedUpAt?]
const GRADE_2 = [
  // Still at school (T03 · 8 remaining)
  ['Ava', 'Wong', 'loc_classroom', [['Mei', 'Wong', 'Mom']]],
  ['Emma', 'Li', 'loc_playground', [['Alex', 'Li', 'Dad']]],
  ['Justin', 'Han', 'loc_playground', [['David', 'Han', 'Dad'], ['Jenny', 'Han', 'Mom']]],
  ['Lucas', 'Patel', 'loc_library', [['Raj', 'Patel', 'Dad']]],
  ['Mia', 'Torres', 'loc_classroom', [['Ana', 'Torres', 'Mom']]],
  ['Noah', 'Kim', 'loc_playground', [['Jordan', 'Kim', 'Mom']]],
  ['Oliver', 'Martin', 'loc_classroom', [['Claire', 'Martin', 'Mom']]],
  ['Sofia', 'Rossi', 'loc_classroom', [['Elena', 'Rossi', 'Mom']]],
  // Picked up today (T04 + T21 · 12 records)
  ['Ben', 'Lee', null, [['Vivian', 'Lee', 'Mom']], '15:11'],
  ['Ella', 'Tan', null, [['Chris', 'Tan', 'Dad']], '15:09'],
  ['Henry', 'Reed', null, [['Alex', 'Reed', 'Dad']], '15:07'],
  ['Isla', 'Park', null, [['Sara', 'Park', 'Mom']], '15:05'],
  ['Grace', 'Wu', null, [['Amy', 'Wu', 'Mom']], '14:59'],
  ['Leo', 'Sun', null, [['Ben', 'Sun', 'Dad']], '14:57'],
  ['Zoe', 'Cho', null, [['Kate', 'Cho', 'Mom']], '14:55'],
  ['Ethan', 'Brown', null, [['Tom', 'Brown', 'Dad']], '14:54'],
  ['Lily', 'Ali', null, [['Nina', 'Ali', 'Mom']], '14:52'],
  ['Jack', 'Moss', null, [['Sam', 'Moss', 'Dad']], '14:50'],
  ['Eva', 'Diaz', null, [['Rosa', 'Diaz', 'Mom']], '14:48'],
  ['Max', 'Ford', null, [['Ian', 'Ford', 'Dad']], '14:46'],
];

/** The base world: matches "T01 · Pickup / Teacher start" at about 3:14 PM. */
function baseSeed(now) {
  const t = (hhmm, day = 0) => at(hhmm, now, day);
  const state = {
    schemaVersion: SCHEMA_VERSION,
    scenario: 'teacher-start',
    // Demo clock: "now" starts at 3:14 PM and then moves with real time.
    clock: { demoAnchor: t('15:14'), realAnchor: now.getTime() },
    settings: { latencyMs: 250, offline: false, locationPermission: 'granted', cameraPermission: 'granted', summaryAvailable: true },
    lastSyncAt: t('15:14'),

    school: {
      id: 'sch_demo',
      name: 'Kiddash Demo School',
      office: { name: 'School office', phone: '(555) 010-2000' },
    },
    locations: [
      { id: 'loc_classroom', name: 'Classrooms', shortName: 'Classroom', kind: 'indoor' },
      { id: 'loc_library', name: 'Library', shortName: 'Library', kind: 'indoor' },
      { id: 'loc_gym', name: 'Gym', shortName: 'Gym', kind: 'indoor' },
      { id: 'loc_playground', name: 'Playground', shortName: 'Playground', kind: 'outdoor' },
      { id: 'loc_north_gate', name: 'North gate', shortName: 'North gate', kind: 'gate' },
    ],
    staff: [
      { id: 'staff_chen', name: 'Ms. Chen', fullName: 'Lin Chen', role: 'teacher', initials: 'MC', avatarUrl: portrait('staff_chen') },
    ],
    classes: [
      { id: 'cls_g2', name: 'Grade 2', teacherId: 'staff_chen', gateId: 'loc_north_gate', dismissalTime: '15:15', channelName: 'Grade 2 Dismissal' },
      { id: 'cls_g1', name: 'Grade 1', teacherId: 'staff_chen', gateId: 'loc_north_gate', dismissalTime: '15:15', channelName: 'Grade 1 Dismissal' },
    ],
    students: [],
    guardians: [],
    passes: [],
    trips: [],
    verifications: [],
    pickups: [],
    conversations: [],
    messages: [],
    events: [],
    // Late pickup items (teacher “Needs attention”): one per late update, with a time or
    // school-zone trigger (docs/demo-scenario.md §5).
    lateItems: [],
  };

  for (const [first, last, loc, gs, pickedAt] of GRADE_2) {
    const sid = `stu_${first.toLowerCase()}`;
    const familyId = `fam_${last.toLowerCase()}_${first.toLowerCase()}`;
    const guardianIds = gs.map(([gf]) => `g_${gf.toLowerCase()}_${last.toLowerCase()}`);
    state.students.push({
      id: sid,
      firstName: first,
      lastName: last,
      displayName: `${first} ${last[0]}.`,
      initials: initials(first, last),
      avatarUrl: portrait(sid),
      classId: 'cls_g2',
      familyId,
      guardianIds,
      status: pickedAt ? 'picked_up' : 'at_school',
      location: pickedAt ? null : { locationId: loc, withStaffId: 'staff_chen', reportedBy: 'staff_chen', reportedAt: t('15:14') },
      plan: { gateId: 'loc_north_gate', scheduledAt: t('15:15'), expectedAt: null, note: null },
    });
    gs.forEach(([gf, gl, relation], i) => {
      state.guardians.push({
        id: guardianIds[i],
        firstName: gf,
        lastName: gl,
        name: `${gf} ${gl}`,
        initials: initials(gf, gl),
        relation,
        familyId,
        studentIds: [sid],
        approvedFor: [sid],
        avatarUrl: portrait(guardianIds[i]),
      });
    });
    // Private pickup conversation, one per family.
    state.conversations.push({
      id: `conv_${first.toLowerCase()}`,
      type: 'private',
      classId: 'cls_g2',
      studentId: sid,
      title: `${first}’s pickup`,
      participantIds: ['staff_chen', ...guardianIds],
    });
    if (pickedAt) {
      state.pickups.push({
        id: `pu_${first.toLowerCase()}_today`,
        studentId: sid,
        guardianId: guardianIds[0],
        confirmedBy: 'staff_chen',
        gateId: 'loc_north_gate',
        at: t(pickedAt),
        method: 'pass_and_teacher_check',
      });
    }
  }

  // Justin's earlier pickups (parent pickup history, previous school days).
  [['15:17', -1], ['15:21', -2], ['15:16', -3]].forEach(([hhmm, d], i) => {
    state.pickups.push({
      id: `pu_justin_prev${i + 1}`, studentId: 'stu_justin', guardianId: 'g_david_han',
      confirmedBy: 'staff_chen', gateId: 'loc_north_gate', at: t(hhmm, d), method: 'pass_and_teacher_check',
    });
  });

  // Class announcement channels.
  state.conversations.push(
    { id: 'conv_cls_g2', type: 'class', classId: 'cls_g2', studentId: null, title: 'Grade 2 Dismissal', participantIds: ['staff_chen'] },
    { id: 'conv_cls_g1', type: 'class', classId: 'cls_g1', studentId: null, title: 'Grade 1 Dismissal', participantIds: ['staff_chen'] },
  );

  const msg = (id, conversationId, senderId, time, text, extra = {}) =>
    state.messages.push({ id, conversationId, senderId, sentAt: t(time), text, status: 'delivered', kind: 'text', pickupChange: null, readBy: {}, ...extra });

  msg('msg_g2_morning', 'conv_cls_g2', 'staff_chen', '09:41',
    'Today’s dismissal is at 3:15 PM. Please meet us at the North gate and have your pickup code ready.',
    { readBy: { g_david_han: t('15:02') } });
  msg('msg_g2_gate', 'conv_cls_g2', 'staff_chen', '14:45',
    'Today’s pickup is at the North gate. Please have your pickup code ready.');
  msg('msg_g1_pass', 'conv_cls_g1', 'staff_chen', '14:45',
    'Please have your pickup code ready at dismissal.', { readBy: { staff_chen: t('14:45') } });
  msg('msg_justin_morning', 'conv_justin', 'staff_chen', '09:41',
    'Please meet us at the North gate today.', { readBy: { g_david_han: t('10:02') } });
  msg('msg_noah_coat', 'conv_noah', 'g_jordan_kim', '14:58',
    'Please bring Noah’s blue coat home today.',
    { readBy: { staff_chen: t('15:00') }, pickupChange: { type: 'note', title: 'Bring his coat', detail: 'Jordan asked for Noah’s blue coat.' } });
  msg('msg_sofia_late', 'conv_sofia', 'g_elena_rossi', '15:01',
    'I’ll be 20 minutes late to pick up Sofia today.',
    { pickupChange: { type: 'late', minutes: 20, expectedAt: t('15:35') } });
  state.students.find((s) => s.id === 'stu_sofia').plan.expectedAt = t('15:35');
  state.students.find((s) => s.id === 'stu_noah').plan.note = 'Bring Noah’s blue coat.';

  // Pickup codes (QR payload is a demo string, never a live credential).
  for (const g of state.guardians) {
    state.passes.push({
      id: `pass_${g.id}`,
      guardianId: g.id,
      studentId: g.studentIds[0],
      code: `KD-${g.firstName.slice(0, 3)}-${g.studentIds[0].slice(4, 7)}-1`.toUpperCase(),
      issuedAt: t('15:00'),
      expiresAt: t('16:30'),
      revoked: false,
    });
  }

  // Families already at the North gate (T02 · arrival order).
  addTrip(state, { student: 'justin', guardian: 'g_david_han', mode: 'sharing', start: t('15:02'), arrive: t('15:12'), ack: null });
  addTrip(state, { student: 'noah', guardian: 'g_jordan_kim', mode: 'manual', start: t('15:04'), arrive: t('15:13'), ack: t('15:13') });
  addTrip(state, { student: 'emma', guardian: 'g_alex_li', mode: 'sharing', start: t('15:05'), arrive: t('15:14'), ack: t('15:14') });
  msg('msg_justin_arrived', 'conv_justin', 'g_david_han', '15:12', 'I’m at the North gate.', { kind: 'arrival' });

  return state;
}

function addTrip(state, { student, guardian, mode, start, arrive, ack }) {
  state.trips.push({
    id: `trip_${student}`,
    studentId: `stu_${student}`,
    guardianId: guardian,
    mode, // 'sharing' | 'manual'
    status: 'active', // 'active' | 'ended' | 'completed'
    stage: arrive ? 'arrived' : 'on_the_way', // 'planned' | 'on_the_way' | 'approaching' | 'arrived'
    etaMinutes: arrive ? 0 : 8,
    startedAt: start,
    headsUpAt: start,
    arrivedAt: arrive,
    stageChangedAt: arrive || start,
    endedAt: null,
    teacherReply: ack ? { type: 'ready', minutes: null, at: ack } : null,
  });
}

// Scenarios: named starting points that line up with specific Figma frames.
export const SCENARIOS = {
  'official-demo': { label: 'Official demo · Step 1 (2:50 PM)', apply: applyOfficialDemo },
  'teacher-start': { label: 'T01 · Teacher start (2 attention · 3 at gate)', apply: () => {} },
  'parent-start': {
    label: 'P01 · Parent start (Justin’s trip not started)',
    apply: (s) => {
      s.trips = s.trips.filter((tr) => tr.id !== 'trip_justin');
      s.messages = s.messages.filter((m) => m.id !== 'msg_justin_arrived');
    },
  },
  'parent-approaching': {
    label: 'T19 · Justin’s dad about 2 min away',
    apply: (s) => {
      s.messages = s.messages.filter((m) => m.id !== 'msg_justin_arrived');
      Object.assign(s.trips.find((tr) => tr.id === 'trip_justin'), {
        stage: 'approaching', etaMinutes: 2, arrivedAt: null, stageChangedAt: s.clock.demoAnchor,
      });
    },
  },
  'all-caught-up': {
    label: 'E05 · Nothing needs a reply',
    apply: (s) => {
      s.trips.find((tr) => tr.id === 'trip_justin').teacherReply = { type: 'ready', minutes: null, at: s.clock.demoAnchor };
      for (const m of s.messages) if (m.senderId.startsWith('g_')) m.readBy.staff_chen = s.clock.demoAnchor;
    },
  },
  'justin-picked-up': {
    label: 'T07 / P09 · Justin handed to David at 3:15 PM',
    apply: (s) => {
      const anchor = new Date(s.clock.demoAnchor);
      const t1515 = at('15:15', anchor);
      s.clock.demoAnchor = at('15:16', anchor);
      const trip = s.trips.find((tr) => tr.id === 'trip_justin');
      Object.assign(trip, { status: 'completed', endedAt: t1515, teacherReply: { type: 'ready', minutes: null, at: t1515 } });
      const stu = s.students.find((x) => x.id === 'stu_justin');
      stu.status = 'picked_up';
      stu.location = null;
      for (const m of s.messages) if (m.conversationId === 'conv_justin') m.readBy.staff_chen = t1515;
      s.pickups.push({ id: 'pu_justin_today', studentId: 'stu_justin', guardianId: 'g_david_han', confirmedBy: 'staff_chen', gateId: 'loc_north_gate', at: t1515, method: 'pass_and_teacher_check' });
    },
  },
};

// ---------- Official two-phone demo (docs/demo-scenario.md) ----------

/** Where each child is at 2:45 PM: Classrooms 7, Library 4, Playground 6, Gym 3. */
const DEMO_AREAS = {
  loc_classroom: ['ava', 'mia', 'oliver', 'sofia', 'ben', 'ella', 'henry'],
  loc_library: ['lucas', 'isla', 'grace', 'leo'],
  loc_playground: ['emma', 'justin', 'noah', 'zoe', 'ethan', 'lily'],
  loc_gym: ['jack', 'eva', 'max'],
};

/** Demo accounts on the start page's Parent variation (demo-scenario §2). */
export const DEMO_ACCOUNTS = [
  { guardianId: 'g_david_han', kind: 'regular' },
  { guardianId: 'g_jordan_kim', kind: 'regular' },
  { guardianId: 'g_alex_li', kind: 'regular' },
  { guardianId: 'g_raj_patel', kind: 'regular' },
  { guardianId: 'g_elena_rossi', kind: 'late_time' },
  { guardianId: 'g_claire_martin', kind: 'late_location' },
];

/** Step 1 state at 2:50 PM: everyone at school, empty chat, no trips, no pickups today. */
function applyOfficialDemo(s) {
  const anchor = new Date(s.clock.demoAnchor);
  const t = (hhmm) => at(hhmm, anchor);
  s.clock.demoAnchor = t('14:50');
  s.lastSyncAt = t('14:50');
  for (const stu of s.students) {
    const locationId = Object.keys(DEMO_AREAS).find((id) => DEMO_AREAS[id].includes(stu.firstName.toLowerCase()));
    stu.status = 'at_school';
    stu.location = { locationId, withStaffId: 'staff_chen', reportedBy: 'staff_chen', reportedAt: t('14:45') };
    stu.plan = { ...stu.plan, expectedAt: null, note: null };
  }
  const today = new Date(anchor).toDateString();
  s.pickups = s.pickups.filter((p) => new Date(p.at).toDateString() !== today);
  s.messages = [];
  s.trips = [];
  s.events = [];
  s.lateItems = [];
  for (const p of s.passes) p.issuedAt = t('14:30');
}

export function buildSeed(scenario = 'teacher-start', now = new Date()) {
  const def = SCENARIOS[scenario];
  if (!def) throw new Error(`Unknown scenario "${scenario}". Try: ${Object.keys(SCENARIOS).join(', ')}`);
  const state = baseSeed(now);
  def.apply(state);
  state.scenario = scenario;
  return state;
}
