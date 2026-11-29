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

/** Teacher = Ms. Chen (staff_chen), parent = David Han (g_david_han). */
export const api: KiddashApi = createKiddashApi() as unknown as KiddashApi;

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
