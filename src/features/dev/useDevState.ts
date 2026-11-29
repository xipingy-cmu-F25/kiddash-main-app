import { useEffect, useState } from 'react';
import { api } from '../../api/client';

/** Re-renders on every mock change and returns a fresh snapshot of dev settings. */
export function useDevState() {
  const [, setVersion] = useState(0);
  useEffect(() => api.subscribe(() => setVersion((v) => v + 1)), []);
  return {
    settings: api.dev.settings(),
    now: api.dev.now(),
    scenario: (api.dev.state() as { scenario?: string }).scenario,
    passCode: api.dev.passCodeFor(),
  };
}
