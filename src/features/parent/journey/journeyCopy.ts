import type { ParentToday } from '../../../api/types';
import type { JourneyState } from '../../../components';

export type SharingState = 'off' | 'sharing' | 'manual';

export interface JourneyCopy {
  /** Screen ID, for tests and tracing back to Figma (product-spec §5.1). */
  screen: string;
  heading: string;
  subtitle: string;
  scene: JourneyState;
  sceneTitle: string;
  sceneSubtitle: string;
  /** Minutes to the gate, only while a sharing trip is on its way. */
  eta: number | null;
  sharing: SharingState;
  /** Context lines under the scene. */
  body: string[];
  /** The journey in one line, for the pickup code (P08 “Ms. Chen is bringing Justin”). */
  passStatus: string;
}

/**
 * The Pickup tab is one screen whose content depends on `stage` and `teacherReply`
 * (product-spec §5.1). Headings and body lines are from the Figma frames P01–P16; scene captions
 * and pass status lines that Figma doesn't spell out are listed in open-questions Q17.
 * A teacher reply changes the words but never implies the parent has arrived.
 */
export function journeyCopy(t: ParentToday): JourneyCopy {
  const child = t.student.firstName;
  const name = t.student.displayName;
  const gate = t.plan.gate;
  const teacher = t.teacher.name;
  const trip = t.trip;
  const manual = trip?.mode === 'manual';
  const checkin = trip?.mode === 'checkin';
  const reply = t.teacherReply?.type;
  const sharing: SharingState = checkin ? 'off' : manual ? 'manual' : 'sharing';
  const late = t.late;
  // What the parent told school today (demo step 3). Guessed copy, see open-questions Q17.
  const lateLine = !late
    ? null
    : late.trigger === 'time'
      ? `You told ${teacher} you’ll arrive at about ${late.expectedLabel}.`
      : `${teacher} will be told when you reach school.`;
  const atSchool = `${child} is at school`;

  switch (t.stage) {
    case 'manual_ready':
      return {
        screen: 'P11',
        heading: 'Ready when you are.',
        subtitle: `${name} · Manual updates`,
        scene: 'manual',
        sceneTitle: 'Your own pace.',
        sceneSubtitle: atSchool,
        eta: null,
        sharing: 'manual',
        body: [
          'No heads-up sent yet.',
          `Tell ${teacher} when you leave. Your location won’t be shared.`,
        ],
        passStatus: 'Manual updates · No heads-up sent yet',
      };
    case 'on_the_way':
      return manual
        ? {
            screen: 'P12',
            heading: 'School knows.',
            subtitle: `${name} · Manual updates`,
            scene: 'manual',
            sceneTitle: 'On your way.',
            sceneSubtitle: atSchool,
            eta: null,
            sharing,
            body: [`${teacher} knows you’re on your way. Tell her when you reach the ${gate}.`],
            passStatus: `${teacher} knows you’re on your way`,
          }
        : {
            screen: 'P03',
            heading: 'You’re on your way.',
            subtitle: `${name} · ${gate}`,
            scene: 'moving',
            sceneTitle: 'On your way.',
            sceneSubtitle: gate,
            eta: trip?.etaMinutes ?? null,
            sharing,
            body: [
              `${teacher} can see that you’re on your way. We’ll send a heads-up as you get closer.`,
            ],
            passStatus: 'You’re on your way',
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
        subtitle: reply ? `${name} · About ${trip?.etaMinutes ?? 2} min away` : `${name} · ${gate}`,
        scene: manual ? 'manual' : 'near',
        sceneTitle: 'Nearly there.',
        sceneSubtitle: gate,
        eta: manual ? null : (trip?.etaMinutes ?? null),
        sharing,
        body: reply ? [] : [`${teacher} has your heads-up. ${child} is still with the class.`],
        passStatus:
          reply === 'ready'
            ? `${teacher} is bringing ${child} to the ${gate}`
            : reply === 'wait'
              ? `${teacher} needs a little more time`
              : 'Nearly there',
      };
    case 'arrived':
      if (checkin && !reply)
        return {
          screen: 'P05',
          heading: 'You’re checked in.',
          subtitle: `${name} · ${gate}`,
          scene: 'atGate',
          sceneTitle: 'You’re here.',
          sceneSubtitle: gate,
          eta: null,
          sharing: 'off',
          body: ['School received your arrival.', `${teacher} will bring ${child} to the ${gate}.`],
          passStatus: `Checked in at the ${gate}`,
        };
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
        eta: null,
        sharing,
        body: reply
          ? []
          : [
              'School received your arrival.',
              `Waiting for ${teacher}’s reply. ${child} is still with the class.`,
            ],
        passStatus:
          reply === 'ready'
            ? `${teacher} is bringing ${child}`
            : reply === 'wait'
              ? `${teacher} needs a little more time`
              : `Checked in at the ${gate}`,
      };
    case 'picked_up':
      return {
        screen: 'P09',
        heading: 'Together again.',
        subtitle: `${name} · Picked up at ${t.pickup?.timeLabel ?? ''}`,
        scene: 'complete',
        sceneTitle: 'Together.',
        sceneSubtitle: `Pickup confirmed · ${t.pickup?.timeLabel ?? ''}`,
        eta: null,
        sharing: 'off',
        body: [
          `${teacher} confirmed the handoff to ${t.pickup?.guardian.name ?? 'you'}. Location sharing has ended.`,
        ],
        passStatus: `Picked up at ${t.pickup?.timeLabel ?? ''}`,
      };
    case 'trip_ended':
      return {
        screen: 'P16',
        heading: 'Trip ended.',
        subtitle: `${name} is still at school`,
        scene: 'start',
        sceneTitle: 'Trip ended.',
        sceneSubtitle: atSchool,
        eta: null,
        sharing: 'off',
        body: [
          'Location sharing is off. Your arrival request has ended. No pickup has been recorded.',
        ],
        passStatus: `Trip ended · ${atSchool}`,
      };
    default:
      return {
        screen: 'P01',
        heading: 'Time for pickup.',
        subtitle: `${name} · Today, ${t.plan.scheduledLabel}`,
        scene: 'start',
        sceneTitle: 'A little closer.',
        sceneSubtitle: atSchool,
        eta: null,
        sharing: 'off',
        body: lateLine
          ? [lateLine, `Slide “I’m at school” when you get to the ${gate}.`]
          : [`Slide “I’m at school” when you get to the ${gate}.`],
        passStatus: late?.expectedAt
          ? `Pickup today · Expected ${late.expectedLabel}`
          : `Pickup today · ${t.plan.scheduledLabel}`,
      };
  }
}

/** “Sharing for this trip” / “Location not shared” chip on the scene. */
export const sharingLabel = (sharing: SharingState) =>
  sharing === 'sharing'
    ? 'Sharing for this trip'
    : sharing === 'manual'
      ? 'Location not shared'
      : null;
