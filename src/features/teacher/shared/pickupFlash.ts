import type { HandoffResult } from '../../../api/types';

/**
 * One-off result shown on the Pickup tab after a flow ends, passed as router location state:
 * - `handoff` → T07 “Handoff complete” (after T06 Confirm handoff)
 * - `wait`    → T10 “Wait update delivered” sheet (after T09 Send update)
 * It's display-only: the data it shows came from the API call that just succeeded.
 */
export type PickupFlash =
  | { kind: 'handoff'; result: HandoffResult }
  | { kind: 'wait'; minutes: number; guardianFirstName: string };

export function readPickupFlash(state: unknown): PickupFlash | null {
  if (!state || typeof state !== 'object' || !('flash' in state)) return null;
  const flash = (state as { flash?: PickupFlash }).flash;
  return flash && (flash.kind === 'handoff' || flash.kind === 'wait') ? flash : null;
}
