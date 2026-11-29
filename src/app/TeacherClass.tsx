import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_CLASS_ID } from './session';

interface TeacherClassValue {
  /** The teacher's class (always “Grade 2” = cls_g2 in the demo). Pass it to every teacher API call that takes a classId. */
  classId: string;
}

const TeacherClassContext = createContext<TeacherClassValue | null>(null);

/**
 * Provides the class for every teacher screen. The demo has no class switcher, so this is fixed
 * to Grade 2; screens still read it from here so a switcher can come back without touching them.
 */
export function TeacherClassProvider({ children }: { children: ReactNode }) {
  return (
    <TeacherClassContext.Provider value={{ classId: DEFAULT_CLASS_ID }}>
      {children}
    </TeacherClassContext.Provider>
  );
}

/** The teacher's class. */
// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useTeacherClass(): TeacherClassValue {
  const value = useContext(TeacherClassContext);
  if (!value) throw new Error('useTeacherClass must be used inside the teacher layout');
  return value;
}
