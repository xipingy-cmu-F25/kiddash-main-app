// Type declarations for the plain-JS mock backend, so the app's calls are typed.
// Keep in sync with src/api.js. View types live in the app at src/api/types.ts
// (see docs/mock-api.md §4); here every payload is typed loosely on purpose and the
// app narrows it in src/api/client.ts.

export type ApiErrorCode =
  | 'OFFLINE'
  | 'NOT_FOUND'
  | 'LOCATION_DENIED'
  | 'MESSAGE_NOT_SENT'
  | 'ALREADY_PICKED_UP'
  | 'INVALID_STATE'
  | 'SUMMARY_UNAVAILABLE'
  | 'NOT_CHECKED_IN';

export class ApiError extends Error {
  constructor(code: ApiErrorCode, message: string, details?: Record<string, unknown>);
  name: 'ApiError';
  code: ApiErrorCode;
  details: Record<string, unknown>;
}

/** Any JSON payload the mock returns. src/api/client.ts gives each call its real type. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped JS boundary, narrowed in src/api/client.ts
type Json = any;
type Call = (...args: Json[]) => Promise<Json>;

export interface ScenarioInfo {
  id: ScenarioId;
  label: string;
}
export type ScenarioId =
  | 'official-demo'
  | 'teacher-start'
  | 'parent-start'
  | 'parent-approaching'
  | 'all-caught-up'
  | 'justin-picked-up';

export interface MockSettings {
  offline: boolean;
  latencyMs: number;
  locationPermission: 'granted' | 'denied' | 'prompt';
  cameraPermission: 'granted' | 'denied' | 'prompt';
  summaryAvailable: boolean;
}

export interface DevApi {
  scenarios(): ScenarioInfo[];
  reset(scenarioId?: ScenarioId): ScenarioId;
  state(): Json;
  now(): string;
  settings(): MockSettings;
  setOffline(offline?: boolean): void;
  setLatency(ms: number): void;
  setLocationPermission(value?: MockSettings['locationPermission']): void;
  setSummaryAvailable(value?: boolean): void;
  advanceClock(minutes: number): void;
  /** Demo director: set the demo clock to a time today, e.g. "15:14". */
  setClock(hhmm: string): void;
  /** Step 8: a “not sure” parent reaches school (default Claire → Oliver). */
  enterSchoolZone(studentId?: string): void;
  /** Report a student in another campus area now (default: Noah → Library). */
  moveStudent(studentId?: string, locationId?: string): void;
  simulateApproach(studentId?: string, etaMinutes?: number): void;
  expirePass(studentId?: string, guardianId?: string): void;
  passCodeFor(studentId?: string, guardianId?: string): string | undefined;
}

export interface KiddashMockApi {
  teacher: Record<string, Call>;
  parent: Record<string, Call>;
  dev: DevApi;
  subscribe(listener: (state: Json) => void): () => void;
  now(): string;
  accounts(): Promise<Json>;
  signInAs(guardianId: string): void;
  signedInGuardian(): string;
  ready: Promise<void>;
  syncStatus(): 'local' | 'connecting' | 'connected' | 'disconnected';
  onSyncStatus(listener: (status: 'local' | 'connecting' | 'connected' | 'disconnected') => void): () => void;
}

export interface CreateKiddashApiOptions {
  /** This device's own clock in ms (tests pass a skewed one). Default `Date.now`. */
  clock?: () => number;
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  /** Per-phone sign-in storage (default sessionStorage). */
  session?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  scenario?: ScenarioId;
  teacherId?: string;
  guardianId?: string;
  /** Sync with the laptop demo server (two-phone demo). */
  remote?: { baseUrl: string };
}

export function createKiddashApi(options?: CreateKiddashApiOptions): KiddashMockApi;

export const SCENARIOS: Record<ScenarioId, { label: string; apply: (state: Json) => void }>;
export function buildSeed(scenario?: ScenarioId, now?: Date): Json;
export const STORAGE_KEY: string;

export function formatTime(iso: string | null | undefined): string;
export function formatRelative(iso: string | null | undefined, nowIso?: string): string;
export function formatDayTime(iso: string | null | undefined, nowIso?: string): string;
