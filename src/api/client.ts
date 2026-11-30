// The ONLY file in the app that imports the mock backend (docs/mock-api.md §1–2).
// To move to a real backend later, replace this file; screens keep calling `api.*`.
import {
  createKiddashApi,
  ApiError,
  formatTime,
  formatRelative,
  formatDayTime,
} from '../../kiddash-mock-backend/src/index.js';
import type { KiddashApi } from './types';

export { ApiError, formatTime, formatRelative, formatDayTime };

/**
 * `npm run demo`: the two-phone demo. Both phones share one database on the laptop's demo
 * server (docs/demo-scenario.md §1). Otherwise each browser keeps its own copy.
 */
export const DEMO_SERVER = import.meta.env.MODE === 'demo';

/** Teacher = Ms. Chen (staff_chen); parent = the demo account this phone signed in as. */
export const api: KiddashApi = createKiddashApi({
  scenario: 'official-demo',
  remote: DEMO_SERVER ? { baseUrl: '/demo-api' } : undefined,
}) as unknown as KiddashApi;

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
