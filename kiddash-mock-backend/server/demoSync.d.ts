import type { IncomingMessage, ServerResponse } from 'node:http';

export const DEMO_API_BASE: string;

export interface DemoSync {
  handle(req: IncomingMessage, res: ServerResponse, next?: () => void): Promise<void> | void;
  get(): { epoch: string; version: number; state: unknown };
}

export function createDemoSync(options?: { scenario?: string }): DemoSync;
