// The one place the app talks to the backend.
// Today this is the localStorage mock; later, replace `createKiddashApi` with a real client
// that keeps the same method names and nothing else has to change.
import { ApiError, createKiddashApi } from '@kiddash/mock';

export const api = createKiddashApi();
export { ApiError };
export type * from './types';

/** A sentence for the user. Unknown errors never show raw technical text. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === 'OFFLINE') return `You’re offline. Last sync ${String(err.details.lastSyncLabel ?? 'unknown')}. Try again when you’re connected.`;
    if (err.code === 'LOCATION_DENIED') return 'Location access wasn’t allowed. You can still send manual updates.';
    return err.message;
  }
  return 'Something went wrong. Try again.';
}
