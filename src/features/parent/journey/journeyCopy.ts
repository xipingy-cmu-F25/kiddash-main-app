import type { ParentToday } from '../../../api/types';
import type { JourneyState } from '../../../components';

export interface JourneyCopy {
  /** Screen ID, for tests and tracing back to Figma. */
  screen: string;
  heading: string;
  subtitle: string;
  scene: JourneyState;
  sceneTitle: string;
  sceneSubtitle: string;
  /** Minutes to the gate: only while a sharing trip is on the way. */
  eta?: number | null;
  sharing: 'off' | 'sharing' | 'manual';
  body?: string;
}

/**
 * The Pickup tab is one screen whose content depends on `stage` and `teacherReply` (product-spec §5.1).
 * Copy is from the Figma frames P01–P12 and P16. A teacher reply changes the heading but never implies arrival.
 */
export function journeyCopy(t: ParentToday): JourneyCopy {
  const child = t.student.firstName;
  const name = t.student.displayName;
  const gate = t.plan.gate;
  const teacher = t.teacher.name;
  const manual = t.trip?.mode === 'manual';
  const reply = t.teacherReply?.type;
  const sharing = manual ? 'manual' : 'sharing';

  switch (t.stage) {
    case 'manual_ready':
      return {
        screen: 'P11',
        heading: 'Ready when you are.',
        subtitle: `${name} · Manual updates`,
        scene: 'manual',
        sceneTitle: 'Your own pace.',
        sceneSubtitle: 'Manual updates',
        sharing: 'manual',
        body: `No heads-up sent yet. Tell ${teacher} when you leave. Your location won’t be shared.`,
      };
    case 'on_the_way':
      return manual
        ? {
            screen: 'P12',
            heading: 'School knows.',
            subtitle: `${name} · Manual updates`,
            scene: 'manual',
            sceneTitle: 'Your own pace.',
            sceneSubtitle: 'Manual updates',
            sharing,
            body: `${teacher} knows you’re on your way. Tell her when you reach the ${gate}.`,
          }
        : {
            screen: 'P03',
            heading: 'You’re on your way.',
            subtitle: `${name} · ${gate}`,
            scene: 'moving',
            sceneTitle: 'On the way',
            sceneSubtitle: gate,
            eta: t.trip?.etaMinutes,
            sharing,
            body: `${teacher} can see that you’re on your way. We’ll send a heads-up as you get closer.`,
          };
    case 'approaching':
      return {
        screen: reply === 'wait' ? 'P04a' : reply === 'ready' ? 'P04b' : 'P04',
        heading:
          reply === 'wait'
            ? 'A little more time.'
            : reply === 'ready'
              ? `${teacher} is ready.`
              : 'Nearly there.',
        subtitle: reply
          ? `${name} · About ${t.trip?.etaMinutes ?? 2} min away`
          : `${name} · ${gate}`,
        scene: 'near',
        sceneTitle: 'Nearly there',
        sceneSubtitle: gate,
        eta: t.trip?.etaMinutes,
        sharing,
        body: reply ? undefined : `${teacher} has your heads-up. ${child} is still with the class.`,
      };
    case 'arrived':
      return {
        screen: reply === 'wait' ? 'P06' : reply === 'ready' ? 'P07' : 'P05',
        heading:
          reply === 'wait'
            ? 'A little more time.'
            : reply === 'ready'
              ? `${child} is coming.`
              : 'You’re checked in.',
        subtitle: reply ? `${name} · You’re at the ${gate}` : `${name} · ${gate}`,
        scene: 'atGate',
        sceneTitle: 'You’re here.',
        sceneSubtitle: gate,
        sharing,
        body: reply
          ? undefined
          : `School received your arrival. Waiting for ${teacher}’s reply. ${child} is still with the class.`,
      };
    case 'picked_up':
      return {
        screen: 'P09',
        heading: 'Together again.',
        subtitle: `${name} · Picked up at ${t.pickup?.timeLabel ?? ''}`,
        scene: 'complete',
        sceneTitle: 'Together.',
        sceneSubtitle: `Pickup confirmed · ${t.pickup?.timeLabel ?? ''}`,
        sharing: 'off',
        body: `${teacher} confirmed the handoff to ${t.pickup?.guardian.name ?? 'you'}. Location sharing has ended.`,
      };
    case 'trip_ended':
      return {
        screen: 'P16',
        heading: 'Trip ended.',
        subtitle: `${name} · Today, ${t.plan.scheduledLabel}`,
        scene: 'start',
        sceneTitle: 'A little closer.',
        sceneSubtitle: `${child} is at school`,
        sharing: 'off',
        body: `${name} is still at school. Location sharing is off.`,
      };
    default:
      return {
        screen: 'P01',
        heading: 'Time for pickup.',
        subtitle: `${name} · Today, ${t.plan.scheduledLabel}`,
        scene: 'start',
        sceneTitle: 'A little closer.',
        sceneSubtitle: `${child} is at school`,
        sharing: 'off',
        body: 'Start this pickup when you’re ready. You choose whether to share your location.',
      };
  }
}
