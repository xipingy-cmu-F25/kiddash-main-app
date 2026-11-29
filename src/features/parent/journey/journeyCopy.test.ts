import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { journeyCopy } from './journeyCopy';

describe('journeyCopy (product-spec §5.1)', () => {
  beforeEach(() => {
    api.dev.setLatency(0);
  });

  it.each([
    ['parent-start', 'P01', 'Time for pickup.'],
    ['parent-approaching', 'P04', 'Nearly there.'],
    ['teacher-start', 'P05', 'You’re checked in.'],
    ['justin-picked-up', 'P09', 'Together again.'],
  ] as const)('%s → %s', async (scenario, screen, heading) => {
    api.dev.reset(scenario);
    api.dev.setLatency(0);
    const copy = journeyCopy(await api.parent.getToday());
    expect(copy.screen).toBe(screen);
    expect(copy.heading).toBe(heading);
  });

  it('a teacher reply while approaching never moves the traveller to the gate', async () => {
    api.dev.reset('parent-approaching');
    api.dev.setLatency(0);
    await api.teacher.replyToArrival('stu_justin', { type: 'ready' });
    const copy = journeyCopy(await api.parent.getToday());
    expect(copy.screen).toBe('P04b');
    expect(copy.scene).toBe('near');
    expect(copy.heading).toBe('Ms. Chen is ready.');
  });

  it('ending the trip shows P16 and keeps the child at school', async () => {
    api.dev.reset('parent-start');
    api.dev.setLatency(0);
    const trip = await api.parent.startTrip(undefined, { mode: 'sharing' });
    await api.parent.endTrip(trip.id);
    const copy = journeyCopy(await api.parent.getToday());
    expect(copy.screen).toBe('P16');
    expect(copy.subtitle).toBe('Justin H. is still at school');
  });
});
