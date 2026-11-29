import type { ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { ComponentsScreen } from '../features/dev/ComponentsScreen';
import { DevScreen } from '../features/dev/DevScreen';
import { StartScreen } from '../features/start/StartScreen';
import { NotFound } from './NotFound';
import { Placeholder } from './Placeholder';
import { ParentLayout, TeacherLayout } from './RoleLayout';
import { ROUTES, type RouteSpec } from './routes';

/**
 * Slices swap in their screens here, one line per route they own, e.g.
 *   '/teacher': () => <T01PickupScreen />,
 * Anything not listed renders its placeholder. Teacher and parent screens render inside
 * their role layout (header + bottom nav), so a screen only renders its content.
 */
const screens: Partial<Record<string, (route: RouteSpec) => ReactNode>> = {
  '/': () => <StartScreen />,
  '/dev': () => <DevScreen />,
  '/dev/components': () => <ComponentsScreen />,
};

const toRoute = (route: RouteSpec): RouteObject => ({
  path: route.path,
  handle: { route },
  element: screens[route.path]?.(route) ?? <Placeholder route={route} />,
});

export const routeObjects: RouteObject[] = [
  ...ROUTES.filter((r) => r.role === 'start' || r.role === 'dev').map(toRoute),
  { element: <TeacherLayout />, children: ROUTES.filter((r) => r.role === 'teacher').map(toRoute) },
  { element: <ParentLayout />, children: ROUTES.filter((r) => r.role === 'parent').map(toRoute) },
  { path: '*', element: <NotFound /> },
];

export const router = createBrowserRouter(routeObjects, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
});
