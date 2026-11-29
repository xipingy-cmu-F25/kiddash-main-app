import { describe, expect, it } from 'vitest';
import type { GuardianView, ParentToday, TeacherReply, TripView } from '../../../api/types';
import { journeyCopy } from './journeyCopy';

const guardian: GuardianView = {
  id: 'g',
  name: 'David Han',
  firstName: 'David',
  initials: 'DH',
  relation: 'Dad',
  avatarUrl: null,
  label: 'David Han · Dad',
};
const trip = (over: Partial<TripView> = {}): TripView => ({
  id: 't',
  studentId: 's',
  startedAt: '',
  arrivedAt: null,
  endedAt: null,
  guardian,
  mode: 'sharing',
  status: 'active',
  stage: 'on_the_way',
  etaMinutes: 8,
  sharingLocation: true,
  arrivedLabel: '',
  teacherReply: null,
  ...over,
});
const reply = (type: 'ready' | 'wait'): TeacherReply => ({
  type,
  minutes: type === 'wait' ? 5 : null,
  at: '',
});
const today = (over: Partial<ParentToday>): ParentToday => ({
  stage: 'not_started',
  student: {
    id: 's',
    firstName: 'Justin',
    lastName: 'Han',
    classId: 'cls_g2',
    displayName: 'Justin H.',
    initials: 'JH',
    avatarUrl: null,
    className: 'Grade 2',
    status: 'at_school',
    location: null,
    statusLine: '',
  },
  teacher: { name: 'Ms. Chen', initials: 'MC' },
  plan: {
    gate: 'North gate',
    scheduledAt: '',
    scheduledLabel: '3:15 PM',
    expectedAt: null,
    expectedLabel: '',
    note: null,
    statusText: '',
  },
  locationPermission: 'granted',
  trip: null,
  teacherReply: null,
  latestTeacherMessage: null,
  pickup: null,
  conversationId: 'c',
  ...over,
});

describe('journeyCopy', () => {
  it.each([
    ['not_started', null, null, 'P01', 'Time for pickup.'],
    [
      'manual_ready',
      trip({ mode: 'manual', stage: 'planned' }),
      null,
      'P11',
      'Ready when you are.',
    ],
    ['on_the_way', trip(), null, 'P03', 'You’re on your way.'],
    ['on_the_way', trip({ mode: 'manual' }), null, 'P12', 'School knows.'],
    ['approaching', trip({ stage: 'approaching', etaMinutes: 2 }), null, 'P04', 'Nearly there.'],
    [
      'approaching',
      trip({ stage: 'approaching', etaMinutes: 2 }),
      reply('wait'),
      'P04a',
      'A little more time.',
    ],
    [
      'approaching',
      trip({ stage: 'approaching', etaMinutes: 2 }),
      reply('ready'),
      'P04b',
      'Ms. Chen is ready.',
    ],
    ['arrived', trip({ stage: 'arrived' }), null, 'P05', 'You’re checked in.'],
    ['arrived', trip({ stage: 'arrived' }), reply('wait'), 'P06', 'A little more time.'],
    ['arrived', trip({ stage: 'arrived' }), reply('ready'), 'P07', 'Justin is coming.'],
    ['trip_ended', null, null, 'P16', 'Trip ended.'],
  ] as const)('%s → %s', (stage, t, teacherReply, screen, heading) => {
    const copy = journeyCopy(today({ stage, trip: t, teacherReply }));
    expect(copy.screen).toBe(screen);
    expect(copy.heading).toBe(heading);
  });

  it('never shows approaching as arrived, even after the teacher replies Ready', () => {
    const copy = journeyCopy(
      today({
        stage: 'approaching',
        trip: trip({ stage: 'approaching', etaMinutes: 2 }),
        teacherReply: reply('ready'),
      }),
    );
    expect(copy.scene).toBe('near');
    expect(copy.subtitle).toBe('Justin H. · About 2 min away');
  });

  it('shows an ETA only on a sharing trip', () => {
    expect(journeyCopy(today({ stage: 'on_the_way', trip: trip() })).eta).toBe(8);
    expect(
      journeyCopy(today({ stage: 'on_the_way', trip: trip({ mode: 'manual', etaMinutes: null }) }))
        .eta,
    ).toBeUndefined();
  });
});
