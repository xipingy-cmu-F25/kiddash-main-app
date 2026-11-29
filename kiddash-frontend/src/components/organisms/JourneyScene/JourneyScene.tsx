import type { CSSProperties } from 'react';
import { Chip, Icon, type IconName } from '@/components/atoms';
import './JourneyScene.css';

export type JourneyState = 'start' | 'moving' | 'near' | 'atGate' | 'complete' | 'manual';

const STATES: Record<JourneyState, { chip: string; title: string; progress: number; icon: IconName; note: string }> = {
  start: { chip: 'Start', title: 'Ready for pickup?', progress: 4, icon: 'pickup', note: 'Illustrative progress, not a live location.' },
  moving: { chip: 'Moving', title: 'On the way to school', progress: 32, icon: 'pickup', note: 'Illustrative progress, not a live location.' },
  near: { chip: 'Near', title: 'Almost at the gate', progress: 66, icon: 'pickup', note: 'Illustrative progress, not a live location.' },
  atGate: { chip: 'At gate', title: 'At the gate', progress: 88, icon: 'pickup', note: 'Illustrative progress, not a live location.' },
  complete: { chip: 'Complete', title: 'Handoff confirmed', progress: 100, icon: 'check', note: 'Handoff was explicitly confirmed.' },
  manual: { chip: 'Manual', title: 'You choose when to update', progress: 4, icon: 'pin', note: 'No location sharing.' },
};

export interface JourneySceneProps {
  /** The host supplies the state explicitly; the scene never infers it from a location. */
  state: JourneyState;
  title?: string;
  note?: string;
}

/** Simplified shared journey illustration with a caption. The manual path stays visually distinct. */
export function JourneyScene({ state, title, note }: JourneySceneProps) {
  const s = STATES[state];
  return (
    <div className="kd-journey" data-journey-state={state}>
      <div className="journey-scene" aria-hidden="true">
        <span className="journey-cloud" />
        <div className="journey-school"><i /><b /><b /><span /></div>
        <div className="journey-road" />
        <span className="journey-traveler" style={{ '--journey-position': `${s.progress}%` } as CSSProperties}><Icon name={s.icon} /></span>
      </div>
      <div className="journey-caption">
        <Chip tone={state === 'complete' ? 'success' : 'info'}>{s.chip}</Chip>
        <strong className="kd-type-title">{title ?? s.title}</strong>
        <small>{note ?? s.note}</small>
      </div>
    </div>
  );
}
