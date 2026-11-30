// Types for everything the mock backend returns (docs/mock-api.md §4).
// The backend is plain JS (kiddash-mock-backend/src/api.js). When you need a field that
// isn't typed here, check api.js first, then add it here in a small shared PR.

import type { ApiErrorCode, DevApi, ScenarioId } from '../../kiddash-mock-backend/src/index.js';

export type { ApiErrorCode, DevApi, ScenarioId };

// ---------- core views ----------

export type StudentStatus = 'at_school' | 'picked_up';
export type TripMode = 'sharing' | 'manual';
export type TripStage = 'planned' | 'on_the_way' | 'approaching' | 'arrived';
export type ParentStage =
  | 'not_started'
  | 'manual_ready'
  | 'on_the_way'
  | 'approaching'
  | 'arrived'
  | 'picked_up'
  | 'trip_ended';
export type TeacherReply = { type: 'ready' | 'wait'; minutes: number | null; at: string } | null;

export interface LocationView {
  id: string;
  name: string;
  withStaff: string | null;
  text: string;
  reportedBy: string;
  reportedAt: string;
  reportedLabel: string;
  /** Whole minutes since the report, on the demo clock. */
  ageMinutes: number;
}

export interface StudentView {
  id: string;
  firstName: string;
  lastName: string;
  /** "Justin H." */
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  classId: string;
  className: string;
  status: StudentStatus;
  location: LocationView | null;
  /** "Playground · Parent here" */
  statusLine: string;
}

export interface GuardianView {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  relation: string;
  avatarUrl: string | null;
  approved?: boolean;
  label: string;
}

export interface TripView {
  id: string;
  studentId: string;
  mode: TripMode;
  status: 'active' | 'ended' | 'completed';
  stage: TripStage;
  etaMinutes: number | null;
  sharingLocation: boolean;
  startedAt: string;
  arrivedAt: string | null;
  endedAt: string | null;
  arrivedLabel: string;
  teacherReply: TeacherReply;
  guardian: GuardianView;
}

export interface AttentionItem {
  kind: 'arrived' | 'approaching' | 'message';
  at: string;
  /** "Dad arrived · Just now" */
  label: string;
  /** "At the North gate · 3:12 PM" */
  detail: string | null;
  quote: string | null;
  student: StudentView;
  guardian: GuardianView | null;
  conversationId?: string;
  tripId: string | null;
  canReplyReady: boolean;
}

export interface QueueEntry {
  position: number;
  tripId: string;
  student: StudentView;
  guardian: GuardianView;
  arrivedAt: string;
  timeLabel: string;
  waitingSince: string;
}

export interface Counts {
  attention: number;
  pickedUp: number;
  remaining: number;
}

export interface PickupView {
  id: string;
  at: string;
  timeLabel: string;
  dayTimeLabel: string;
  student: StudentView;
  guardian: GuardianView;
  confirmedBy: string;
  gate: string;
  identityCheck: string;
  /** "Mom · Vivian Lee · 3:11 PM" */
  line: string;
}

export interface PlanView {
  gate: string;
  scheduledAt: string;
  scheduledLabel: string;
  expectedAt: string | null;
  expectedLabel: string;
  note: string | null;
  statusText: string;
}

export type PickupChange =
  | { type: 'late'; minutes: number; expectedAt: string }
  | { type: 'note'; title: string; detail: string };

export interface MessageView {
  id: string;
  conversationId: string;
  text: string;
  kind: 'text' | 'arrival' | 'teacher_reply';
  status: 'delivered' | 'failed';
  senderId: string;
  senderName: string;
  mine: boolean;
  sentAt: string;
  timeLabel: string;
  relativeLabel: string;
  readAt: string | null;
  pickupChange: PickupChange | null;
}

export interface ConversationView {
  id: string;
  type: 'class' | 'private';
  title: string;
  classId: string;
  student: StudentView | null;
  guardians: GuardianView[];
  familyCount?: number;
  subtitle: string;
  unread: number;
  lastMessage: MessageView | null;
  plan: PlanView | null;
  messages?: MessageView[];
}

// ---------- teacher payloads ----------

export interface ClassInfo {
  id: string;
  name: string;
  teacherId: string;
  gateId: string;
  /** "15:15" */
  dismissalTime: string;
  channelName: string;
}

export interface StaffMe {
  id: string;
  name: string;
  fullName: string;
  role: string;
  initials: string;
  avatarUrl: string | null;
  classes: ClassInfo[];
}

export interface PickupBoard {
  class: ClassInfo;
  counts: Counts;
  attention: AttentionItem[];
  arrivalQueue: QueueEntry[];
  atGateCount: number;
  nextInQueue: QueueEntry | null;
  lastSyncAt: string;
}

export interface StudentDetails {
  student: StudentView;
  guardians: GuardianView[];
  pickupToday: GuardianView;
  plan: PlanView;
  trip: TripView | null;
  pickup: PickupView | null;
  conversationId?: string;
}

export interface CampusArea {
  id: string;
  name: string;
  count: number;
  students: StudentView[];
}

export interface CampusMap {
  class: ClassInfo;
  total: number;
  areas: CampusArea[];
  atGateCount: number;
  /** The class's pickup gate and the families waiting there, in arrival order. */
  gate: { id: string; name: string; families: QueueEntry[] };
  lastReportAt: string | null;
  lastReportLabel: string;
}

export interface SummaryItem {
  student: StudentView;
  type: PickupChange['type'];
  title: string;
  detail: string;
  source: {
    messageId: string;
    conversationId: string;
    senderName: string;
    timeLabel: string;
    label: string;
  };
}

export type ScanResult =
  | { result: 'invalid' }
  | { result: 'verified'; verificationId: string; student: StudentView; guardian: GuardianView }
  | { result: 'expired' | 'not_approved'; student: StudentView; guardian: GuardianView }
  | {
      result: 'already_picked_up';
      student: StudentView;
      guardian: GuardianView;
      pickup: PickupView;
    };

export type IdentityResult =
  | { status: 'matched'; next: 'confirm_handoff' }
  | { status: 'mismatch'; pickupRecorded: false; office: unknown; guidance: string };

export interface HandoffResult {
  pickup: PickupView;
  counts: Counts;
  nextInQueue: QueueEntry | null;
  locationSharingEnded: true;
}

export interface ActivityEvent {
  id: string;
  type: string;
  studentId: string;
  text: string;
  at: string;
  timeLabel: string;
}

export type ArrivalReply =
  { type: 'ready'; text?: string } | { type: 'wait'; minutes: number; text?: string };

export interface TeacherApi {
  me(): Promise<StaffMe>;
  getPickupBoard(classId?: string): Promise<PickupBoard>;
  getArrivalQueue(classId?: string): Promise<{ gate: string; families: QueueEntry[] }>;
  getRemainingStudents(classId?: string): Promise<StudentView[]>;
  searchStudents(
    query: string,
    options?: { classId?: string; includePickedUp?: boolean },
  ): Promise<{ query: string; total: number; results: StudentView[] }>;
  getStudent(studentId: string): Promise<StudentDetails>;
  getPickupHistory(options?: {
    classId?: string;
    query?: string;
    offset?: number;
    limit?: number;
  }): Promise<{ total: number; offset: number; records: PickupView[] }>;
  getPickupRecord(pickupId: string): Promise<PickupView>;
  getCampusMap(classId?: string): Promise<CampusMap>;
  reportLocation(studentId: string, locationId: string): Promise<StudentView>;
  getConversations(): Promise<{
    atAGlance: { changeCount: number; since: string; sinceLabel: string };
    classes: ConversationView[];
    pickupConversations: ConversationView[];
  }>;
  getConversation(
    conversationId: string,
    options?: { markAsRead?: boolean },
  ): Promise<ConversationView & { messages: MessageView[] }>;
  sendMessage(conversationId: string, text: string): Promise<MessageView>;
  replyToArrival(
    studentId: string,
    reply?: ArrivalReply,
  ): Promise<{ trip: TripView; message: MessageView; notified: string }>;
  getPickupSummary(
    classId?: string,
  ): Promise<{ updatedAt: string; updatedLabel: string; items: SummaryItem[]; disclaimer: string }>;
  scanPass(codeOrQr: string): Promise<ScanResult>;
  confirmIdentity(verificationId: string, matches: boolean): Promise<IdentityResult>;
  /** The ONLY call that records a pickup (product-spec §2). */
  confirmHandoff(verificationId: string): Promise<HandoffResult>;
  getAlerts(classId?: string): Promise<{ attention: AttentionItem[]; events: ActivityEvent[] }>;
}

// ---------- parent payloads ----------

export interface ParentToday {
  stage: ParentStage;
  /** location is always null: parents never see on-campus location. */
  student: StudentView;
  teacher: { name: string; initials: string };
  plan: PlanView;
  trip: TripView | null;
  teacherReply: TeacherReply;
  latestTeacherMessage: MessageView | null;
  pickup: PickupView | null;
  locationPermission: 'granted' | 'denied' | 'prompt';
  conversationId: string;
}

export interface PassView {
  id: string;
  code: string;
  qrPayload: string;
  status: 'active' | 'expired' | 'revoked';
  issuedAt: string;
  expiresAt: string;
  gate: string;
  student: StudentView;
  guardian: GuardianView;
}

export interface ParentApi {
  me(): Promise<GuardianView & { children: StudentView[] }>;
  getToday(studentId?: string): Promise<ParentToday>;
  startTrip(studentId: string | undefined, options?: { mode?: TripMode }): Promise<TripView>;
  sendOnMyWay(tripId: string): Promise<TripView>;
  markArrived(tripId: string): Promise<TripView>;
  endTrip(tripId: string): Promise<TripView>;
  getPass(studentId?: string): Promise<PassView>;
  refreshPass(studentId?: string): Promise<PassView>;
  sendLateUpdate(studentId: string | undefined, minutes?: number): Promise<MessageView>;
  retryMessage(messageId: string): Promise<MessageView>;
  getConversations(): Promise<{
    classes: ConversationView[];
    private: (ConversationView & { teacher: string })[];
  }>;
  getConversation(
    conversationId: string,
    options?: { markAsRead?: boolean },
  ): Promise<ConversationView & { messages: MessageView[] }>;
  sendMessage(conversationId: string, text: string): Promise<MessageView>;
  getPickupHistory(
    studentId?: string,
  ): Promise<{ student: StudentView; today: PickupView[]; earlier: PickupView[] }>;
  getReceipt(pickupId: string): Promise<PickupView & { locationSharingEnded: true }>;
}

export interface KiddashApi {
  teacher: TeacherApi;
  parent: ParentApi;
  dev: DevApi;
  /** Called after every change, including changes made in another tab. Returns unsubscribe. */
  subscribe(listener: () => void): () => void;
  /** Current demo-clock time (ISO). */
  now(): string;
}
