// Shapes returned by the Kiddash API (see kiddash-mock-backend/README.md).
// Only the fields the screens read are typed here; add more as screens need them.

export interface StudentView {
  id: string;
  firstName: string;
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  className: string;
  status: 'at_school' | 'picked_up';
  location: { name: string; text: string; reportedLabel: string } | null;
  statusLine: string;
}

export interface GuardianView {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  relation: string;
  avatarUrl: string | null;
  label: string;
}

export interface Counts {
  attention: number;
  pickedUp: number;
  remaining: number;
}

export interface AttentionItem {
  kind: 'arrived' | 'approaching' | 'message';
  student: StudentView;
  guardian: GuardianView | null;
  conversationId?: string;
  label: string;
  detail: string | null;
  quote: string | null;
  canReplyReady: boolean;
}

export interface QueueEntry {
  position: number;
  tripId: string;
  student: StudentView;
  guardian: GuardianView;
  timeLabel: string;
  waitingSince: string;
}

export interface PickupBoard {
  class: { id: string; name: string };
  counts: Counts;
  attention: AttentionItem[];
  arrivalQueue: QueueEntry[];
  atGateCount: number;
  nextInQueue: QueueEntry | null;
}

export interface PickupRecord {
  id: string;
  timeLabel: string;
  dayTimeLabel: string;
  student: StudentView;
  guardian: GuardianView;
  confirmedBy: string;
  gate: string;
  line: string;
}

export type TeacherReply = { type: 'ready' | 'wait'; minutes: number | null; at: string };

export interface TripView {
  id: string;
  mode: 'sharing' | 'manual';
  status: 'active' | 'ended' | 'completed';
  stage: 'planned' | 'on_the_way' | 'approaching' | 'arrived';
  etaMinutes: number | null;
  sharingLocation: boolean;
  arrivedLabel: string;
  teacherReply: TeacherReply | null;
}

export interface MessageView {
  id: string;
  text: string;
  senderName: string;
  mine: boolean;
  timeLabel: string;
}

export type ScanResult =
  | { result: 'invalid' }
  | { result: 'expired' | 'not_approved'; student: StudentView; guardian: GuardianView }
  | { result: 'already_picked_up'; student: StudentView; guardian: GuardianView; pickup: PickupRecord }
  | { result: 'verified'; verificationId: string; student: StudentView; guardian: GuardianView };

export type ParentStage = 'not_started' | 'manual_ready' | 'on_the_way' | 'approaching' | 'arrived' | 'picked_up' | 'trip_ended';

export interface ParentToday {
  stage: ParentStage;
  student: StudentView;
  teacher: { name: string; initials: string };
  plan: { gate: string; scheduledLabel: string; statusText: string };
  trip: TripView | null;
  teacherReply: TeacherReply | null;
  latestTeacherMessage: MessageView | null;
  pickup: PickupRecord | null;
  conversationId: string;
}

export interface PassView {
  code: string;
  status: 'active' | 'expired' | 'revoked';
  gate: string;
  student: StudentView;
  guardian: GuardianView;
}

export type ApiErrorCode = 'OFFLINE' | 'NOT_FOUND' | 'LOCATION_DENIED' | 'MESSAGE_NOT_SENT' | 'ALREADY_PICKED_UP' | 'INVALID_STATE' | 'SUMMARY_UNAVAILABLE';

export interface KiddashApi {
  teacher: {
    getPickupBoard(classId?: string): Promise<PickupBoard>;
    getArrivalQueue(classId?: string): Promise<{ gate: string; families: QueueEntry[] }>;
    getRemainingStudents(classId?: string): Promise<StudentView[]>;
    getPickupHistory(opts?: { classId?: string; offset?: number; limit?: number }): Promise<{ total: number; records: PickupRecord[] }>;
    searchStudents(query: string, opts?: { classId?: string; includePickedUp?: boolean }): Promise<{ total: number; results: StudentView[] }>;
    getConversation(conversationId: string): Promise<unknown>;
    sendMessage(conversationId: string, text: string): Promise<MessageView>;
    replyToArrival(studentId: string, reply: { type: 'ready'; text?: string } | { type: 'wait'; minutes?: number; text?: string }): Promise<{ notified: string }>;
    scanPass(codeOrQr: string): Promise<ScanResult>;
    confirmIdentity(verificationId: string, matches: boolean): Promise<{ status: 'matched' | 'mismatch'; guidance?: string }>;
    confirmHandoff(verificationId: string): Promise<{ pickup: PickupRecord; counts: Counts; nextInQueue: QueueEntry | null }>;
  };
  parent: {
    getToday(studentId?: string): Promise<ParentToday>;
    startTrip(studentId: string | undefined, opts: { mode: 'sharing' | 'manual' }): Promise<TripView>;
    sendOnMyWay(tripId: string): Promise<TripView>;
    markArrived(tripId: string): Promise<TripView>;
    endTrip(tripId: string): Promise<TripView>;
    getPass(studentId?: string): Promise<PassView>;
    refreshPass(studentId?: string): Promise<PassView>;
    sendLateUpdate(studentId: string | undefined, minutes?: number): Promise<MessageView>;
  };
  dev: {
    scenarios(): Array<{ id: string; label: string }>;
    reset(scenarioId?: string): string;
    state(): { scenario: string };
    passCodeFor(studentId?: string, guardianId?: string): string | undefined;
    simulateApproach(studentId?: string, etaMinutes?: number): void;
    setOffline(offline?: boolean): void;
  };
  subscribe(listener: () => void): () => void;
}
