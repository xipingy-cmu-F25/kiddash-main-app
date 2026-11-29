import { createContext, useContext, useState, type ReactNode } from 'react';
import { getTeacherClassId, rememberTeacherClassId } from './session';

interface TeacherClassValue {
  /** Selected class (“Grade 2” = cls_g2). Pass it to every teacher API call that takes a classId. */
  classId: string;
  setClassId: (classId: string) => void;
}

const TeacherClassContext = createContext<TeacherClassValue | null>(null);

export function TeacherClassProvider({ children }: { children: ReactNode }) {
  const [classId, setState] = useState(getTeacherClassId);
  const setClassId = (next: string) => {
    rememberTeacherClassId(next);
    setState(next);
  };
  return (
    <TeacherClassContext.Provider value={{ classId, setClassId }}>
      {children}
    </TeacherClassContext.Provider>
  );
}

/** The class chosen in the teacher header switcher. */
// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useTeacherClass(): TeacherClassValue {
  const value = useContext(TeacherClassContext);
  if (!value) throw new Error('useTeacherClass must be used inside the teacher layout');
  return value;
}
