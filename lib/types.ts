export type TopicType =
  | 'Áp lực thi cử'
  | 'Công việc'
  | 'Gia đình'
  | 'Tình cảm'
  | 'Cô đơn'
  | 'Xa nhà'
  | 'Bản thân'
  | 'Tâm sự'
  | 'Khác';

export type MoodType =
  | 'Bình yên'
  | 'Vui'
  | 'Mệt'
  | 'Lo âu'
  | 'Buồn'
  | 'Cô đơn';

export type BottleMode = 'normal' | 'journey' | 'timed';
export type BottleStatus = 'drifting' | 'docked' | 'expired' | 'held' | 'removed';

export type SafetyTier = 1 | 2 | 3;

export interface SafetyPhrase {
  id: string;
  phrase: string;
  tier: SafetyTier;
  category?: string;
  enabled: boolean;
}

export interface Hotline {
  id: string;
  name: string;
  phone: string;
  displayPhone: string;
  description: string;
  hours: string;
  free: boolean;
  priority: number;
}

export interface DecisionLog {
  id: string;
  bottleId: string;
  adminId: string;
  decision: 'approve' | 'keep_held' | 'remove';
  reason: string;
  timestamp: string;
}

export interface BottleReply {
  id: string;
  bottleId: string;
  authorDevice: string;
  text: string;
  templateId?: string;
  isHidden: boolean;
  heartsCount?: number;
  createdAt: string;
}

export interface Bottle {
  id: string;
  authorDevice: string;
  nickname?: string;
  text: string;
  topic: TopicType;
  mood: MoodType;
  mode: BottleMode;
  status: BottleStatus;
  hopsCount: number;
  allowFar?: boolean;
  allowShare: boolean;
  isSensitive: boolean;
  safetyTier?: SafetyTier;
  matchedSafetyPhrase?: string;
  recoveryCode?: string | null;
  openAt?: string | null;
  durationDays?: number;
  openedResponse?: string | null;
  isOpened?: boolean;
  expiresAt: string;
  createdAt: string;
  heartsCount?: number;
  replies?: BottleReply[];
  distanceNauticalMiles?: number;
}

export interface GlobalChatMessage {
  id: string;
  authorDevice: string;
  nickname?: string;
  text: string;
  createdAt: string;
  heartsCount?: number;
  isReported?: boolean;
}

export interface SeaAnnouncement {
  id: string;
  title: string;
  content: string;
  type: 'notice' | 'poll';
  pollOptions?: { id: string; text: string; votes: number }[];
  reactions: { heart: number; wave: number; sparkle: number };
  active: boolean;
  createdAt: string;
}

export interface Device {
  deviceId: string;
  warningScore: number;
  isLocked: boolean;
  lockedUntil?: string | null;
  createdAt: string;
  lastActive: string;
}

export interface MoodLog {
  id: string;
  deviceId: string;
  date: string; // YYYY-MM-DD
  mood: MoodType;
  createdAt: string;
}

export interface SeenBottle {
  deviceId: string;
  bottleId: string;
  seenAt: string;
}

export interface Report {
  id: string;
  reporterDevice: string;
  bottleId: string;
  reason: string;
  createdAt: string;
}

export interface Appeal {
  id: string;
  deviceId: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string | null;
}

export interface SafetyFlag {
  id: string;
  targetType: 'bottle' | 'reply';
  targetId: string;
  tier: 1 | 2 | 3;
  matchedPattern?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface DayMoodPoint {
  date: string;
  dayOfWeek: string;
  mood: MoodType | null;
  score: number;
}

export interface WeeklyMoodData {
  days: DayMoodPoint[];
  dominantMood: MoodType | null;
  summaryTitle: string;
  summaryBadge: string;
}

export interface WarmReplyCard {
  id: string;
  bottleId: string;
  text: string;
  senderTag: string;
  timeAgo: string;
  heartsCount: number;
  createdAt: string;
  bottleTopic?: string;
}

export interface JournalSummary {
  sentCount: number;
  driftingCount: number;
  empathyCount: number;
}

export interface SupportTicket {
  id: string;
  deviceId: string;
  topic: string;
  content: string;
  status: 'open' | 'resolved' | 'closed';
  createdAt: string;
}
