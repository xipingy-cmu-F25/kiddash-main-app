import type { ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { Placeholder } from './Placeholder';
import { NotFound } from './NotFound';
import { ROUTES, type RouteSpec } from './routes';
import { ComponentsScreen } from '../features/dev/ComponentsScreen';
import { DevScreen } from '../features/dev/DevScreen';
import { P01PickupScreen } from '../features/parent/journey/P01PickupScreen';
import { P20LateScreen } from '../features/parent/late/P20LateScreen';
import { P08PassScreen } from '../features/parent/pass/P08PassScreen';
import { P02TripStartScreen } from '../features/parent/trip/P02TripStartScreen';
import { P13TripOptionsScreen } from '../features/parent/trip/P13TripOptionsScreen';
import { P15EndTripScreen } from '../features/parent/trip/P15EndTripScreen';
import { StartScreen } from '../features/start/StartScreen';
import { T01PickupScreen } from '../features/teacher/pickup/T01PickupScreen';
import { T02ArrivalsScreen } from '../features/teacher/pickup/T02ArrivalsScreen';
import { T03RemainingScreen } from '../features/teacher/pickup/T03RemainingScreen';
import { T04HistoryScreen } from '../features/teacher/pickup/T04HistoryScreen';
import { T09WaitScreen } from '../features/teacher/respond/T09WaitScreen';
import { T05ScanScreen } from '../features/teacher/scan/T05ScanScreen';

/**
 * Slices swap in their screens here, one line per route they own, e.g.
 *   '/teacher': <T01PickupScreen />,
 * Anything not listed renders its M0 placeholder.
 */
const screens: Partial<Record<string, (route: RouteSpec) => ReactNode>> = {
  // M1
  '/': () => <StartScreen />,
  '/dev': () => <DevScreen />,
  '/dev/components': () => <ComponentsScreen />,
  // T-A · Pickup board
  '/teacher': () => <T01PickupScreen />,
  '/teacher/arrivals': () => <T02ArrivalsScreen />,
  '/teacher/remaining': () => <T03RemainingScreen />,
  '/teacher/history': () => <T04HistoryScreen />,
  // T-B · Arrival replies
  '/teacher/respond/:studentId/wait': () => <T09WaitScreen />,
  // T-C · Scan & handoff
  '/teacher/scan': () => <T05ScanScreen />,
  // P-A · Pickup journey
  '/parent': () => <P01PickupScreen />,
  // P-B · Trip setup & options
  '/parent/trip/start': () => <P02TripStartScreen />,
  '/parent/trip/options': () => <P13TripOptionsScreen />,
  '/parent/trip/end': () => <P15EndTripScreen />,
  // P-C · Pickup pass
  '/parent/pass': () => <P08PassScreen />,
  // P-D · Late update
  '/parent/late': () => <P20LateScreen />,
};

/** Routes that render a real screen. Every other route in ROUTES still shows its placeholder. */
export const builtPaths: ReadonlySet<string> = new Set(Object.keys(screens));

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
