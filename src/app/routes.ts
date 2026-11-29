// Route map: the contract between people building different screens (product-spec §3.3).
// Don't rename or remove a path without updating product-spec.md in the same PR.
// In M0 every route renders <Placeholder>. Each slice replaces `element` in router.tsx
// for the routes it owns (roadmap.md).

export const FIGMA_FILE = 'https://www.figma.com/design/7rW83A3evUKDuRe08XmO6A/Kiddash';
export const figmaFrame = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId}`;

export type Role = 'start' | 'teacher' | 'parent' | 'dev';
export type NavTab = 'Map' | 'Pickup' | 'Chat' | 'Alerts' | 'My code' | null;

export interface RouteSpec {
  path: string;
  role: Role;
  /** Screen IDs this route shows, as in product-spec §3.3. */
  screens: string;
  title: string;
  /** Main Figma frame (node id, "19-7"), or null when the route has no frame (start page). */
  frame: string | null;
  /** Selected bottom-nav tab; null = nav hidden (focused flow) or no nav. */
  nav: NavTab;
  /** Roadmap slice that owns the screens. */
  slice: string;
}

export const ROUTES: readonly RouteSpec[] = [
  {
    path: '/',
    role: 'start',
    screens: 'Start',
    title: 'Start page (demo sign-in)',
    frame: null,
    nav: null,
    slice: 'M1',
  },
  {
    path: '/dev',
    role: 'dev',
    screens: 'Demo controls',
    title: 'Demo controls',
    frame: '169-9601',
    nav: null,
    slice: 'M1',
  },
  {
    path: '/dev/components',
    role: 'dev',
    screens: 'Component gallery',
    title: 'Components',
    frame: '402-226',
    nav: null,
    slice: 'M1',
  },

  // ---------- Teacher ----------
  {
    path: '/teacher',
    role: 'teacher',
    screens: 'T01, T19/T19a, T20, T10, E05',
    title: 'Pickup',
    frame: '19-7',
    nav: 'Pickup',
    slice: 'T-A',
  },
  {
    path: '/teacher/arrivals',
    role: 'teacher',
    screens: 'T02',
    title: 'Arrival order',
    frame: '19-134',
    nav: 'Pickup',
    slice: 'T-A',
  },
  {
    path: '/teacher/remaining',
    role: 'teacher',
    screens: 'T03',
    title: 'Still at school',
    frame: '19-223',
    nav: 'Pickup',
    slice: 'T-A',
  },
  {
    path: '/teacher/history',
    role: 'teacher',
    screens: 'T04 → T21',
    title: 'Pickup history',
    frame: '19-346',
    nav: 'Pickup',
    slice: 'T-A',
  },
  {
    path: '/teacher/history/:pickupId',
    role: 'teacher',
    screens: 'Pickup receipt',
    title: 'Pickup receipt',
    frame: '169-9475',
    nav: 'Pickup',
    slice: 'T-A',
  },
  {
    path: '/teacher/respond/:studentId/wait',
    role: 'teacher',
    screens: 'T09',
    title: 'Need more time',
    frame: '19-754',
    nav: 'Pickup',
    slice: 'T-B',
  },
  {
    path: '/teacher/scan',
    role: 'teacher',
    screens: 'T05, T05a/b/c, T06, T07, T08, E02, E03, E04, E06',
    title: 'Scan pickup pass',
    frame: '19-439',
    nav: null,
    slice: 'T-C',
  },
  {
    path: '/teacher/students/:studentId',
    role: 'teacher',
    screens: 'T14',
    title: 'Student details',
    frame: '19-1164',
    nav: 'Map',
    slice: 'T-D',
  },
  {
    path: '/teacher/map',
    role: 'teacher',
    screens: 'T11, T12, E01, T13',
    title: 'Campus map',
    frame: '19-897',
    nav: 'Map',
    slice: 'T-D',
  },
  {
    path: '/teacher/chat',
    role: 'teacher',
    screens: 'T15',
    title: 'Messages',
    frame: '19-1245',
    nav: 'Chat',
    slice: 'T-E',
  },
  {
    path: '/teacher/chat/summary',
    role: 'teacher',
    screens: 'T17, E09',
    title: 'Today’s pickup changes',
    frame: '19-1413',
    nav: 'Chat',
    slice: 'T-E',
  },
  {
    path: '/teacher/chat/:conversationId',
    role: 'teacher',
    screens: 'T16, T18, T22, T23, T24',
    title: 'Conversation',
    frame: '19-1346',
    nav: 'Chat',
    slice: 'T-E',
  },
  {
    path: '/teacher/alerts',
    role: 'teacher',
    screens: 'Alerts',
    title: 'Alerts',
    frame: '169-9445',
    nav: 'Alerts',
    slice: 'T-F',
  },

  // ---------- Parent ----------
  {
    path: '/parent',
    role: 'parent',
    screens: 'P01, P03–P07, P04a, P04b, P09, P11, P12, P16',
    title: 'Pickup',
    frame: '94-1221',
    nav: 'Pickup',
    slice: 'P-A',
  },
  {
    path: '/parent/trip/start',
    role: 'parent',
    screens: 'P02, location prompt, P10',
    title: 'Choose arrival updates',
    frame: '94-1321',
    nav: null,
    slice: 'P-B',
  },
  {
    path: '/parent/trip/options',
    role: 'parent',
    screens: 'P13, P14',
    title: 'Trip options',
    frame: '108-2674',
    nav: 'Pickup',
    slice: 'P-B',
  },
  {
    path: '/parent/trip/end',
    role: 'parent',
    screens: 'P15',
    title: 'End trip',
    frame: '94-2615',
    nav: null,
    slice: 'P-B',
  },
  {
    path: '/parent/late',
    role: 'parent',
    screens: 'P20 → P21 / P22, P26',
    title: 'Late update',
    frame: '94-2378',
    nav: 'Pickup',
    slice: 'P-D',
  },
  {
    path: '/parent/pass',
    role: 'parent',
    screens: 'P08, P25, P27/E07',
    title: 'Pickup pass',
    frame: '94-1797',
    nav: 'My code',
    slice: 'P-C',
  },
  {
    path: '/parent/chat',
    role: 'parent',
    screens: 'P17',
    title: 'Messages',
    frame: '108-2818',
    nav: 'Chat',
    slice: 'P-D',
  },
  {
    path: '/parent/chat/:conversationId',
    role: 'parent',
    screens: 'P18, P19, E10',
    title: 'Conversation',
    frame: '108-2893',
    nav: 'Chat',
    slice: 'P-D',
  },
  {
    path: '/parent/history',
    role: 'parent',
    screens: 'P23',
    title: 'Pickup history',
    frame: '108-3020',
    nav: 'Pickup',
    slice: 'P-E',
  },
  {
    path: '/parent/history/:pickupId',
    role: 'parent',
    screens: 'P24, E08',
    title: 'Pickup receipt',
    frame: '108-3079',
    nav: 'Pickup',
    slice: 'P-E',
  },
];
