/**
 * Router state that asks the Pickup board to open the reply sheet (T19 / T19a) for one student.
 * Set by “Reply →” on the arrival alert; read by T01.
 */
export interface RespondRequest {
  respondTo: string;
}

export function readRespondRequest(state: unknown): string | null {
  if (!state || typeof state !== 'object' || !('respondTo' in state)) return null;
  const id = (state as Partial<RespondRequest>).respondTo;
  return typeof id === 'string' ? id : null;
}
