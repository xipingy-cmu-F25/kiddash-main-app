import { useSyncExternalStore } from 'react';
import { api } from './client';
import type { SyncStatus } from './types';

/** Live status of this phone's link to the laptop demo server (`local` without one). */
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(api.onSyncStatus, api.syncStatus, api.syncStatus);
}
