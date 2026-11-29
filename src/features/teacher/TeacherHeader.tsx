import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { useApi } from '../../api/useApi';
import { AppHeader, MenuButton, TextLink } from '../../components';
import { useTeacherClass } from './useTeacherClass';

/** Teacher header: class switcher “Grade 2 ⌄” (with Sign out) + “Demo” badge that opens the demo controls. */
export function TeacherHeader() {
  const { classId, setClassId } = useTeacherClass();
  const navigate = useNavigate();
  const me = useApi(() => api.teacher.me(), []);
  const options = (me.data?.classes ?? [{ id: classId, name: 'Grade 2' }]).map((c) => ({
    value: c.id,
    label: c.name,
  }));
  return (
    <AppHeader
      trailing={
        <>
          <MenuButton
            label="Choose a class"
            options={options}
            value={classId}
            onChange={setClassId}
            actions={[{ label: 'Sign out', onSelect: () => navigate('/') }]}
          />
          <TextLink to="/dev">Demo</TextLink>
        </>
      }
    />
  );
}
