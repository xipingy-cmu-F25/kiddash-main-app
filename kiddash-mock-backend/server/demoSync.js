// Demo server for the two-phone demo (docs/demo-scenario.md §1).
// Holds ONE copy of the mock database in the laptop's memory so a teacher phone and a parent
// phone see the same data. Plain Node, no dependencies. `npm run demo` mounts it inside the
// Vite dev server (vite.config.ts), so the app and this API share one HTTPS origin.
//
//   GET  /demo-api/state   → { epoch, version, state }
//   PUT  /demo-api/state   { epoch, baseVersion, state } → { epoch, version } | 409 { epoch, version, state }
//                          (baseVersion null = overwrite, used by “Reset”)
//   GET  /demo-api/events  → Server-Sent Events, one { epoch, version, state } frame per change
//
// `epoch` is new every time the server starts. Versions restart at 1 then, so a phone that
// kept its tab open must take the new copy whatever version it had (otherwise it would ignore
// every change until the new server's version caught up with its old one).
// `serverNow` is the laptop's clock: phones run the demo clock on it, so two phones whose own
// clocks disagree still stamp messages in the right order.

import { randomUUID } from 'node:crypto';
import { buildSeed } from '../src/seed.js';

export const DEMO_API_BASE = '/demo-api';

export function createDemoSync({ scenario = 'official-demo' } = {}) {
  const epoch = randomUUID();
  let version = 1;
  let state = buildSeed(scenario);
  const clients = new Set();

  const send = (res, status, body) => {
    res.statusCode = status;
    res.setHeader('content-type', 'application/json');
    res.setHeader('cache-control', 'no-store');
    res.end(JSON.stringify(body));
  };

  const broadcast = () => {
    const frame = `data: ${JSON.stringify({ epoch, version, state, serverNow: Date.now() })}\n\n`;
    for (const res of clients) res.write(frame);
  };

  const readBody = (req) =>
    new Promise((resolve, reject) => {
      let raw = '';
      req.setEncoding('utf8');
      req.on('data', (chunk) => { raw += chunk; });
      req.on('end', () => {
        try { resolve(JSON.parse(raw || '{}')); } catch (err) { reject(err); }
      });
      req.on('error', reject);
    });

  /** Connect-style middleware: handles /demo-api/*, passes everything else to `next`. */
  async function handle(req, res, next) {
    const path = (req.url ?? '').split('?')[0];
    if (!path.startsWith(DEMO_API_BASE)) return next?.();
    const route = path.slice(DEMO_API_BASE.length);

    if (req.method === 'GET' && route === '/state') return send(res, 200, { epoch, version, state, serverNow: Date.now() });

    if (req.method === 'PUT' && route === '/state') {
      let body;
      try { body = await readBody(req); } catch { return send(res, 400, { error: 'Bad JSON' }); }
      if (!body?.state) return send(res, 400, { error: 'Missing state' });
      const stale = body.epoch !== epoch || body.baseVersion !== version;
      if (body.baseVersion !== null && stale) return send(res, 409, { epoch, version, state, serverNow: Date.now() });
      version += 1;
      state = body.state;
      broadcast();
      return send(res, 200, { epoch, version, serverNow: Date.now() });
    }

    if (req.method === 'GET' && route === '/events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
      res.write(`data: ${JSON.stringify({ epoch, version, state, serverNow: Date.now() })}\n\n`);
      clients.add(res);
      const ping = setInterval(() => res.write(': ping\n\n'), 20000);
      req.on('close', () => { clearInterval(ping); clients.delete(res); });
      return undefined;
    }

    return send(res, 404, { error: 'Not found' });
  }

  return { handle, get: () => ({ epoch, version, state }) };
}
