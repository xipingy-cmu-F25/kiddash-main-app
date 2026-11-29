import type { ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { Placeholder } from './Placeholder';
import { NotFound } from './NotFound';
import { ROUTES, type RouteSpec } from './routes';
import { StartScreen } from '../features/start/StartScreen';

/**
 * Slices swap in their screens here, one line per route they own, e.g.
 *   '/teacher': <T01PickupScreen />,
 * Anything not listed renders its M0 placeholder.
 */
const screens: Partial<Record<string, (route: RouteSpec) => ReactNode>> = {
  '/': (route) => <StartScreen route={route} />,
};

export const routeObjects: RouteObject[] = [
  ...ROUTES.map((route) => ({
    path: route.path,
    element: screens[route.path]?.(route) ?? <Placeholder route={route} />,
  })),
  { path: '*', element: <NotFound /> },
];

export const router = createBrowserRouter(routeObjects, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
});
