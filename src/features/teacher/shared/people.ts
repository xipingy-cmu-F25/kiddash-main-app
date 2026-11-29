import type { PersonSummary } from '../../../components';
import type { GuardianView, StudentView } from '../../../api/types';

/** “Justin H.” · “Grade 2” */
export const studentSummary = (student: StudentView): PersonSummary => ({
  name: student.displayName,
  initials: student.initials,
  avatarUrl: student.avatarUrl,
  detail: student.className,
});

/** “David Han” · “Dad · Authorized” */
export const guardianSummary = (guardian: GuardianView): PersonSummary => ({
  name: guardian.name,
  initials: guardian.initials,
  avatarUrl: guardian.avatarUrl,
  detail: guardian.approved === false ? guardian.relation : `${guardian.relation} · Authorized`,
});

/** “Justin’s dad” */
export const familyPhrase = (student: StudentView, guardian: GuardianView | null) =>
  `${student.firstName}’s ${guardian ? guardian.relation.toLowerCase() : 'family'}`;
