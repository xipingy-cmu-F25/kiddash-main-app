import { Chip, Icon, type ChipTone } from '@/components/atoms';
import './Scanner.css';

export type ScannerState = 'ready' | 'captured' | 'invalid';

const STATES: Record<ScannerState, { message: string; chip: string; tone: ChipTone }> = {
  ready: { message: 'Align the pickup code within the frame.', chip: 'Ready', tone: 'neutral' },
  captured: { message: 'Pickup pass captured. Verify the guardian separately.', chip: 'Captured', tone: 'success' },
  invalid: { message: 'Code expired. Request an updated pickup pass.', chip: 'Invalid / expired', tone: 'attention' },
};

/** Scanner surface. A captured code identifies a pass; it does not confirm identity or record a handoff. */
export function Scanner({ state, message }: { state: ScannerState; message?: string }) {
  const s = STATES[state];
  return (
    <div className="kd-scanner" data-scanner-state={state} role="status">
      <div className="kd-scan-window"><Icon name={state === 'invalid' ? 'close' : 'qr'} /></div>
      <p>{message ?? s.message}</p>
      <Chip tone={s.tone}>{s.chip}</Chip>
    </div>
  );
}
