import type { ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { ComponentsScreen } from '../features/dev/ComponentsScreen';
import { DevScreen } from '../features/dev/DevScreen';
import { StartScreen } from '../features/start/StartScreen';
import { AlertsScreen } from '../features/teacher/alerts/AlertsScreen';
import { T15MessagesScreen } from '../features/teacher/chat/T15MessagesScreen';
import { T16ConversationScreen } from '../features/teacher/chat/T16ConversationScreen';
import { T17SummaryScreen } from '../features/teacher/chat/T17SummaryScreen';
import { T11CampusMapScreen } from '../features/teacher/map/T11CampusMapScreen';
import { T14StudentDetailsScreen } from '../features/teacher/map/T14StudentDetailsScreen';
import { T01PickupScreen } from '../features/teacher/pickup/T01PickupScreen';
import { T02ArrivalOrderScreen } from '../features/teacher/pickup/T02ArrivalOrderScreen';
import { T03StillAtSchoolScreen } from '../features/teacher/pickup/T03StillAtSchoolScreen';
import { T04PickupHistoryScreen } from '../features/teacher/pickup/T04PickupHistoryScreen';
import { TeacherReceiptScreen } from '../features/teacher/pickup/TeacherReceiptScreen';
import { T09NeedMoreTimeScreen } from '../features/teacher/respond/T09NeedMoreTimeScreen';
import { T05ScanScreen } from '../features/teacher/scan/T05ScanScreen';
import { P18ConversationScreen } from '../features/parent/chat/P18ConversationScreen';
import { P17MessagesScreen } from '../features/parent/chat/P17MessagesScreen';
import { P23HistoryScreen } from '../features/parent/history/P23HistoryScreen';
import { P24ReceiptScreen } from '../features/parent/history/P24ReceiptScreen';
import { P01PickupScreen } from '../features/parent/journey/P01PickupScreen';
import { P20LateScreen } from '../features/parent/late/P20LateScreen';
import { P08PassScreen } from '../features/parent/pass/P08PassScreen';
import { P02TripStartScreen } from '../features/parent/trip/P02TripStartScreen';
import { P13TripOptionsScreen } from '../features/parent/trip/P13TripOptionsScreen';
import { P15EndTripScreen } from '../features/parent/trip/P15EndTripScreen';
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
  // M2 · teacher slices T-A…T-F
  '/teacher': () => <T01PickupScreen />,
  '/teacher/arrivals': () => <T02ArrivalOrderScreen />,
  '/teacher/remaining': () => <T03StillAtSchoolScreen />,
  '/teacher/history': () => <T04PickupHistoryScreen />,
  '/teacher/history/:pickupId': () => <TeacherReceiptScreen />,
  '/teacher/respond/:studentId/wait': () => <T09NeedMoreTimeScreen />,
  '/teacher/scan': () => <T05ScanScreen />,
  '/teacher/students/:studentId': () => <T14StudentDetailsScreen />,
  '/teacher/map': () => <T11CampusMapScreen />,
  '/teacher/chat': () => <T15MessagesScreen />,
  '/teacher/chat/summary': () => <T17SummaryScreen />,
  '/teacher/chat/:conversationId': () => <T16ConversationScreen />,
  '/teacher/alerts': () => <AlertsScreen />,
  // M3 · parent slices P-A…P-E
  '/parent': () => <P01PickupScreen />,
  '/parent/trip/start': () => <P02TripStartScreen />,
  '/parent/trip/options': () => <P13TripOptionsScreen />,
  '/parent/trip/end': () => <P15EndTripScreen />,
  '/parent/late': () => <P20LateScreen />,
  '/parent/pass': () => <P08PassScreen />,
  '/parent/chat': () => <P17MessagesScreen />,
  '/parent/chat/:conversationId': () => <P18ConversationScreen />,
  '/parent/history': () => <P23HistoryScreen />,
  '/parent/history/:pickupId': () => <P24ReceiptScreen />,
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
