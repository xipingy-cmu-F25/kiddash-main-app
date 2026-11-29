import { useSyncExternalStore } from 'react';

// The class chosen in the header switcher. Routes are separate entries in src/app/router.tsx
// (no shared layout), so the choice lives here and every teacher screen reads the same value.
let classId = 'cls_g2';
const listeners = new Set<() => void>();

function setClassId(next: string) {
  classId = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTeacherClass() {
  const current = useSyncExternalStore(subscribe, () => classId);
  return { classId: current, setClassId };
}
