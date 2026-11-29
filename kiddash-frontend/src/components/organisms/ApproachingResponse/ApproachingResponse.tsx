import type { ReactNode } from 'react';
import { Button, Chip, Icon } from '@/components/atoms';
import { cx } from '@/utils/cx';
import './ApproachingResponse.css';

export interface ApproachingResponseProps {
  /** prompt = waiting for the teacher · ready / wait = the teacher has answered */
  state: 'prompt' | 'ready' | 'wait';
  chip?: string;
  title: string;
  children: ReactNode;
  /** Shown under the text in the ready / wait states. */
  note?: string;
  onReady?: () => void;
  onWait?: () => void;
  /** Which reply is being sent. Blocks duplicate submissions. */
  pending?: 'ready' | 'wait' | null;
}

/** A parent is close or at the gate. Replying is preparation; it never records a handoff. */
export function ApproachingResponse({ state, chip, title, children, note, onReady, onWait, pending }: ApproachingResponseProps) {
  return (
    <section className={cx('kd-response', state !== 'prompt' && state)}>
      {state === 'prompt' ? chip && <Chip tone="info">{chip}</Chip> : <Icon name={state === 'ready' ? 'check' : 'history'} />}
      <h3 className="kd-type-title">{title}</h3>
      <p>{children}</p>
      {state === 'prompt' && (
        <div className="kd-row wrap">
          <Button size="compact" onClick={onWait} loading={pending === 'wait'} disabled={pending === 'ready'}>Need a minute</Button>
          <Button size="compact" variant="secondary" onClick={onReady} loading={pending === 'ready'} disabled={pending === 'wait'}>Getting ready</Button>
        </div>
      )}
      {state !== 'prompt' && note && <small>{note}</small>}
    </section>
  );
}
