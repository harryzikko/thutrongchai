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

export interface BottleReply {
  id: string;
  bottleId: string;
  authorDevice: string;
  text: string;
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

export interface JournalSummary {
  dominantMood: MoodType;
  totalSent: number;
  activeDrifting: number;
  receivedEmpathy: number;
  unlockedTimedCount: number;
  activeTimedCount: number;
}

export interface UserQuota {
  freeFishesRemaining: number;
  isLighthouseKeeper: boolean; // VIP Subscription
  unlockedBottlesCount: number;
  equippedSkin: string;
  equippedParchment: string;
  lastQuotaResetDate: string;
}
