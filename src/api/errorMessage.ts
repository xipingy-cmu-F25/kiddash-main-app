import { isApiError } from './client';

/** A sentence for the user: what happened and what to do next. Never a raw code. */
export function errorMessage(error: unknown): string {
  if (isApiError(error)) {
    if (error.code === 'OFFLINE') {
      const lastSync = String(error.details.lastSyncLabel ?? 'unknown');
      return `Offline · Last sync ${lastSync}. Check your connection, then try again.`;
    }
    if (error.code === 'LOCATION_DENIED') {
      return 'Location access wasn’t allowed. You can still send manual updates.';
    }
    return error.message;
  }
  return 'Something went wrong. Try again.';
}
