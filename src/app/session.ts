// Per-tab UI session: last chosen role (to preselect the start page) and the teacher's class.
// sessionStorage only, never app data (product-spec §3.1). Every access is guarded because
// storage can be blocked (private mode, sandboxed previews).

export type DemoRole = 'teacher' | 'parent';

const ROLE_KEY = 'kiddash:last-role';
const CLASS_KEY = 'kiddash:teacher-class';
export const DEFAULT_CLASS_ID = 'cls_g2';

function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // Storage blocked: the choice just isn't remembered.
  }
}

export const getLastRole = (): DemoRole => (read(ROLE_KEY) === 'parent' ? 'parent' : 'teacher');
export const rememberRole = (role: DemoRole) => write(ROLE_KEY, role);
export const getTeacherClassId = () => read(CLASS_KEY) ?? DEFAULT_CLASS_ID;
export const rememberTeacherClassId = (classId: string) => write(CLASS_KEY, classId);
export const clearSession = () => write(CLASS_KEY, null);
