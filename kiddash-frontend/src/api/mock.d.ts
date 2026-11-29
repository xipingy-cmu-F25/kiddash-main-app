declare module '@kiddash/mock' {
  import type { ApiErrorCode, KiddashApi } from '@/api/types';
  export function createKiddashApi(options?: { scenario?: string; teacherId?: string; guardianId?: string }): KiddashApi;
  export class ApiError extends Error {
    code: ApiErrorCode;
    details: Record<string, unknown>;
  }
}
