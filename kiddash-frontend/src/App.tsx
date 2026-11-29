import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from '@/pages/home/HomePage';
import { ParentCodePage } from '@/pages/parent/ParentCodePage';
import { ParentPickupPage } from '@/pages/parent/ParentPickupPage';
import { NotBuiltPage } from '@/pages/shared/NotBuiltPage';
import { StyleguidePage } from '@/pages/styleguide/StyleguidePage';
import { TeacherPickupPage } from '@/pages/teacher/TeacherPickupPage';

/** Routes use the hash so the build can be hosted as static files (e.g. GitHub Pages). */
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/teacher" element={<Navigate to="/teacher/pickup" replace />} />
        <Route path="/teacher/pickup" element={<TeacherPickupPage />} />
        <Route path="/teacher/:tab" element={<NotBuiltPage role="teacher" />} />
        <Route path="/parent" element={<Navigate to="/parent/pickup" replace />} />
        <Route path="/parent/pickup" element={<ParentPickupPage />} />
        <Route path="/parent/code" element={<ParentCodePage />} />
        <Route path="/parent/:tab" element={<NotBuiltPage role="parent" />} />
        <Route path="/styleguide" element={<StyleguidePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
