import fs from 'fs';
import path from 'path';
import {
  Bottle,
  Device,
  MoodLog,
  SeenBottle,
  Report,
  Appeal,
  SafetyFlag,
  MoodType,
  TopicType,
  DecisionLog,
  SafetyTier,
  BottleReply,
  WeeklyMoodData,
  DayMoodPoint,
  WarmReplyCard,
  JournalSummary,
  GlobalChatMessage,
  SeaAnnouncement,
  SupportTicket
} from './types';
import { COMMUNITY_COUNT_THRESHOLD, GENERIC_MOOD_SENTENCE } from './constants';
import { evaluateSafety } from './safety';
import { SAMPLE_INITIAL_BOTTLES } from './sampleBottles';

export function generateRecoveryCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code.slice(0, 4) + '-' + code.slice(4);
}

export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

interface DatabaseSchema {
  devices: Device[];
  bottles: Bottle[];
  replies: BottleReply[];
  seenBottles: SeenBottle[];
  moodLogs: MoodLog[];
  reports: Report[];
  appeals: Appeal[];
  safetyFlags: SafetyFlag[];
  decisionLogs: DecisionLog[];
  globalChatMessages?: GlobalChatMessage[];
  seaAnnouncements?: SeaAnnouncement[];
  supportTickets?: SupportTicket[];
  lastResetDate?: string;
}

const DB_FILE = path.join(process.cwd(), 'data', 'database.json');

function getInitialData(): DatabaseSchema {
  return {
    devices: [],
    bottles: [...SAMPLE_INITIAL_BOTTLES],
    seenBottles: [],
    replies: [],
    moodLogs: [],
    reports: [],
    appeals: [],
    safetyFlags: [],
    decisionLogs: [],
    globalChatMessages: [],
    seaAnnouncements: [],
    supportTickets: []
  };
}

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.load();
  }

  private load(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Could not read database file, initializing memory DB:', e);
    }
    const initial = getInitialData();
    this.save(initial);
    return initial;
  }

  private save(dataToSave?: DatabaseSchema) {
    try {
      const data = dataToSave || this.data;
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.warn('Could not persist database to disk:', e);
    }
  }

  // --- Devices & Lockout Logic ---
  public getOrCreateDevice(deviceId: string): Device {
    let dev = this.data.devices.find(d => d.deviceId === deviceId);
    if (!dev) {
      dev = {
        deviceId,
        warningScore: 0,
        isLocked: false,
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString()
      };
      this.data.devices.push(dev);
      this.save();
    } else {
      dev.lastActive = new Date().toISOString();
      this.save();
    }
    return dev;
  }

  public checkDeviceLock(deviceId: string): { isLocked: boolean; reason?: string } {
    const dev = this.getOrCreateDevice(deviceId);
    if (dev.isLocked) {
      return { isLocked: true, reason: 'Thiết bị của bạn đã bị khóa do vi phạm tiêu chuẩn cộng đồng.' };
    }
    if (dev.warningScore >= 3) {
      dev.isLocked = true;
      this.save();
      return { isLocked: true, reason: 'Thiết bị của bạn đã bị khóa do nhận quá nhiều cảnh báo vi phạm.' };
    }
    return { isLocked: false };
  }

  // --- Bottles Logic ---
  public createBottle(params: {
    authorDevice: string;
    text: string;
    topic: TopicType;
    mood: MoodType;
    allowShare?: boolean;
    mode?: 'normal' | 'journey' | 'timed';
    durationDays?: number;
    openAt?: string;
    allowFar?: boolean;
    nickname?: string;
  }): Bottle {
    const { isLocked, reason } = this.checkDeviceLock(params.authorDevice);
    if (isLocked) {
      throw new Error(reason || 'Thiết bị đang bị khóa.');
    }

    const trimmedText = params.text.trim();
    const safety = evaluateSafety(trimmedText);

    // Tier 3: Violation (Harassment, vulgarity, spam, doxxing)
    // Blocked from drifting, increments warning score
    if (safety.tier === 3) {
      const dev = this.getOrCreateDevice(params.authorDevice);
      dev.warningScore += 1;
      if (dev.warningScore >= 3) {
        dev.isLocked = true;
      }
      this.save();
      throw new Error('Nội dung chứa từ ngữ hoặc thông tin không phù hợp với tiêu chuẩn an toàn của cộng đồng.');
    }

    const bottleId = 'bottle-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
    const now = new Date().toISOString();

    // Tier 1: High risk (suicide / self-harm)
    // Status is 'held' - never drifts. Shown caring screen to author, queued for priority admin review.
    // False positives NEVER lock device or add warning score!
    const isTier1 = safety.tier === 1;

    // Tier 2: Despair / exhaustion
    // Published with sensitive flag, shown only to users who opted in to read heavy bottles.
    const isTier2 = safety.tier === 2;

    const isTimed = params.mode === 'timed';
    const isJourney = !isTimed && (params.mode === 'journey' || !!params.allowFar);
    
    let openAt: string | undefined = undefined;
    let duration = isTimed ? (params.durationDays || 100) : undefined;

    if (isTimed) {
      if (params.openAt) {
        const targetMs = new Date(params.openAt).getTime();
        if (!isNaN(targetMs) && targetMs > Date.now()) {
          openAt = new Date(targetMs).toISOString();
          const diffMs = targetMs - Date.now();
          duration = Math.max(0.01, Number((diffMs / 86400000).toFixed(3)));
        }
      }
      if (!openAt && duration) {
        openAt = new Date(Date.now() + duration * 86400000).toISOString();
      }
    }
    const recoveryCode = isTimed ? generateRecoveryCode() : undefined;

    const bottle: Bottle = {
      id: bottleId,
      authorDevice: params.authorDevice,
      nickname: params.nickname?.trim().slice(0, 20) || undefined,
      text: trimmedText,
      topic: params.topic,
      mood: params.mood,
      mode: isTimed ? 'timed' : isJourney ? 'journey' : (params.mode || 'normal'),
      status: isTier1 ? 'held' : isTimed ? 'docked' : 'drifting',
      hopsCount: 0,
      allowFar: isTimed ? false : (params.allowFar ?? isJourney),
      allowShare: isTimed ? false : !!params.allowShare,
      isSensitive: isTier2,
      safetyTier: safety.tier || undefined,
      matchedSafetyPhrase: safety.matchedPhrase,
      recoveryCode: recoveryCode || null,
      openAt: openAt || null,
      durationDays: duration,
      isOpened: false,
      distanceNauticalMiles: isJourney ? 3 : 0,
      expiresAt: isTimed
        ? new Date(new Date(openAt || now).getTime() + 365 * 86400000).toISOString()
        : new Date(Date.now() + 7 * 86400000).toISOString(),
      createdAt: now,
      heartsCount: 0
    };

    if (safety.tier) {
      this.data.safetyFlags.push({
        id: 'flag-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        targetType: 'bottle',
        targetId: bottle.id,
        tier: safety.tier,
        matchedPattern: safety.matchedPhrase,
        status: 'pending',
        createdAt: now
      });
    }

    this.data.bottles.unshift(bottle);
    this.save();
    return bottle;
  }

  public getBottleById(id: string, viewerDevice?: string): Bottle | undefined {
    const bottle = this.data.bottles.find(b => b.id === id);
    if (!bottle) return undefined;
    return {
      ...bottle,
      replies: this.getBottleReplies(bottle.id, viewerDevice)
    };
  }

  // --- Journey Bottle Reply Operations (P4) ---
  public addReplyToBottle(params: {
    bottleId: string;
    authorDevice: string;
    text: string;
    templateId?: string;
  }): {
    success: boolean;
    reply?: BottleReply;
    bottle?: Bottle;
    tier?: SafetyTier;
    caring?: boolean;
    error?: string;
  } {
    const { isLocked, reason } = this.checkDeviceLock(params.authorDevice);
    if (isLocked) {
      throw new Error(reason || 'Thiết bị đang bị khóa.');
    }

    const bottle = this.data.bottles.find(b => b.id === params.bottleId);
    if (!bottle) {
      throw new Error('Không tìm thấy chai thư');
    }

    if (bottle.status !== 'drifting') {
      throw new Error('Chai thư đã cập bến hoặc không còn trôi dạt.');
    }

    if (bottle.authorDevice === params.authorDevice) {
      throw new Error('Không thể thêm lời hồi đáp vào chai của chính mình.');
    }

    const replyText = params.text.trim();
    if (!replyText) {
      throw new Error('Vui lòng nhập nội dung lời nhắn');
    }

    if (replyText.length > 140) {
      throw new Error('Lời nhắn tối đa 140 ký tự');
    }

    // Safety check on reply text (P2)
    const safety = evaluateSafety(replyText);
    if (safety.tier === 1) {
      return {
        success: false,
        tier: 1,
        caring: true,
        error: 'Lời nhắn này được giữ lại vì bạn xứng đáng nhận được sự đồng hành tốt hơn.'
      };
    }

    if (safety.tier === 3) {
      const dev = this.getOrCreateDevice(params.authorDevice);
      dev.warningScore += 1;
      if (dev.warningScore >= 3) {
        dev.isLocked = true;
      }
      this.save();
      throw new Error('Nội dung phản hồi không phù hợp với tiêu chuẩn an toàn của cộng đồng.');
    }

    const reply: BottleReply = {
      id: 'rep-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      bottleId: bottle.id,
      authorDevice: params.authorDevice,
      text: replyText,
      templateId: params.templateId,
      isHidden: false,
      heartsCount: 0,
      createdAt: new Date().toISOString()
    };

    if (!this.data.replies) {
      this.data.replies = [];
    }
    this.data.replies.push(reply);

    // Increment hopsCount
    bottle.hopsCount = (bottle.hopsCount || 0) + 1;
    bottle.distanceNauticalMiles = (bottle.distanceNauticalMiles || 3) + Math.floor(Math.random() * 3) + 2;

    // Check docking: docks after 5 replies
    if (bottle.hopsCount >= 5) {
      bottle.status = 'docked';
    }

    this.save();
    return { success: true, reply, bottle };
  }

  public getBottleReplies(bottleId: string, viewerDevice?: string): BottleReply[] {
    const bottle = this.data.bottles.find(b => b.id === bottleId);
    const isAuthor = bottle && viewerDevice && bottle.authorDevice === viewerDevice;
    const all = (this.data.replies || []).filter(r => r.bottleId === bottleId);

    if (isAuthor) {
      return all;
    }
    return all.filter(r => !r.isHidden);
  }

  public hideBottleReply(bottleId: string, replyId: string, authorDevice: string): boolean {
    const bottle = this.data.bottles.find(b => b.id === bottleId);
    if (!bottle || bottle.authorDevice !== authorDevice) {
      throw new Error('Bạn không có quyền ẩn lời nhắn trong chai này');
    }

    const reply = (this.data.replies || []).find(r => r.id === replyId && r.bottleId === bottleId);
    if (!reply) {
      throw new Error('Không tìm thấy lời nhắn');
    }

    reply.isHidden = true;
    this.save();
    return true;
  }

  public unhideBottleReply(bottleId: string, replyId: string, authorDevice: string): boolean {
    const bottle = this.data.bottles.find(b => b.id === bottleId);
    if (!bottle || bottle.authorDevice !== authorDevice) {
      throw new Error('Bạn không có quyền quản lý lời nhắn trong chai này');
    }

    const reply = (this.data.replies || []).find(r => r.id === replyId && r.bottleId === bottleId);
    if (!reply) {
      throw new Error('Không tìm thấy lời nhắn');
    }

    reply.isHidden = false;
    this.save();
    return true;
  }

  public heartReply(replyId: string): BottleReply | null {
    const reply = (this.data.replies || []).find(r => r.id === replyId);
    if (!reply) return null;
    reply.heartsCount = (reply.heartsCount || 0) + 1;
    this.save();
    return reply;
  }

  public getDockedJourneyBottles(deviceId: string): Bottle[] {
    const bottles = this.data.bottles.filter(
      b => b.authorDevice === deviceId && (b.mode === 'journey' || b.allowFar)
    );

    return bottles.map(b => {
      return {
        ...b,
        replies: this.getBottleReplies(b.id, deviceId)
      };
    });
  }

  // --- Timed Bottles Operations (P3) ---
  public getTimedBottles(deviceId: string): Bottle[] {
    return this.data.bottles
      .filter(b => b.authorDevice === deviceId && b.mode === 'timed')
      .sort((a, b) => new Date(a.openAt || '').getTime() - new Date(b.openAt || '').getTime());
  }

  public restoreTimedBottle(deviceId: string, recoveryCode: string): Bottle {
    const cleanInput = normalizeRecoveryCode(recoveryCode);
    if (!cleanInput) {
      throw new Error('Mã khôi phục không hợp lệ');
    }

    const bottle = this.data.bottles.find(
      b => b.mode === 'timed' && normalizeRecoveryCode(b.recoveryCode || '') === cleanInput
    );

    if (!bottle) {
      throw new Error('Không tìm thấy chai hẹn giờ tương ứng với mã khôi phục này.');
    }

    // Re-assign ownership to the current device
    bottle.authorDevice = deviceId;
    this.save();
    return bottle;
  }

  public openTimedBottle(params: {
    bottleId: string;
    deviceId: string;
    reflectionResponse?: string;
  }): Bottle {
    const bottle = this.data.bottles.find(b => b.id === params.bottleId);
    if (!bottle) {
      throw new Error('Không tìm thấy chai thư');
    }
    if (bottle.authorDevice !== params.deviceId) {
      throw new Error('Bạn không có quyền mở chai thư của người khác');
    }
    if (bottle.mode !== 'timed') {
      throw new Error('Chai thư không phải là chai hẹn giờ');
    }

    const now = new Date();
    const openDate = new Date(bottle.openAt || '');
    if (now < openDate) {
      throw new Error('Chưa đến ngày mở chai hẹn giờ này');
    }

    bottle.isOpened = true;
    if (params.reflectionResponse && params.reflectionResponse.trim()) {
      bottle.openedResponse = params.reflectionResponse.trim();
    }

    this.save();
    return bottle;
  }

  public fishBottle(deviceId: string, topicFilter?: string, optInSensitive: boolean = false): Bottle | null {
    const { isLocked } = this.checkDeviceLock(deviceId);
    if (isLocked) return null;

    const seenIds = new Set(
      this.data.seenBottles
        .filter(s => s.deviceId === deviceId)
        .map(s => s.bottleId)
    );

    const repliedBottleIds = new Set(
      (this.data.replies || [])
        .filter(r => r.authorDevice === deviceId)
        .map(r => r.bottleId)
    );

    // Candidates:
    // 1. status is 'drifting'
    // 2. mode is NOT 'timed' (timed bottles are strictly private to author, never drift)
    // 3. not authored by this device
    // 4. not seen before by this device
    // 5. not already replied to by this device
    // 6. not expired
    // 7. matches topic filter (if specified and not 'all')
    // 8. sensitive filter: if optInSensitive is false, exclude sensitive bottles
    const now = new Date().toISOString();
    let candidates = this.data.bottles.filter(b => {
      if (b.status !== 'drifting') return false;
      if (b.mode === 'timed') return false;
      if (b.authorDevice === deviceId) return false;
      if (seenIds.has(b.id)) return false;
      if (repliedBottleIds.has(b.id)) return false;
      if (b.expiresAt < now) return false;
      if (topicFilter && topicFilter !== 'Tất cả' && topicFilter !== 'all' && b.topic !== topicFilter) {
        return false;
      }
      if (!optInSensitive && b.isSensitive) {
        return false;
      }
      return true;
    });

    if (candidates.length === 0) {
      // Fallback: If no unseen candidate bottles remain (reader has seen all available drifting bottles),
      // allow ocean currents to re-drift bottles that were not authored by this device,
      // so the ocean never feels dead or empty to active readers.
      const fallbackCandidates = this.data.bottles.filter(b => {
        if (b.status !== 'drifting') return false;
        if (b.mode === 'timed') return false;
        if (b.authorDevice === deviceId) return false;
        if (repliedBottleIds.has(b.id)) return false;
        if (b.expiresAt < now) return false;
        if (topicFilter && topicFilter !== 'Tất cả' && topicFilter !== 'all' && b.topic !== topicFilter) {
          return false;
        }
        if (!optInSensitive && b.isSensitive) return false;
        return true;
      });

      if (fallbackCandidates.length > 0) {
        // Pick one that wasn't the immediately preceding seen bottle if possible
        const lastSeen = this.data.seenBottles.filter(s => s.deviceId === deviceId).slice(-1)[0];
        let pool = fallbackCandidates;
        if (fallbackCandidates.length > 1 && lastSeen) {
          pool = fallbackCandidates.filter(b => b.id !== lastSeen.bottleId);
        }
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        return {
          ...chosen,
          replies: this.getBottleReplies(chosen.id, deviceId)
        };
      }

      return null;
    }

    // Pick random
    const randomIndex = Math.floor(Math.random() * candidates.length);
    const chosen = candidates[randomIndex];

    // Mark as seen
    this.data.seenBottles.push({
      deviceId,
      bottleId: chosen.id,
      seenAt: now
    });
    this.save();

    return {
      ...chosen,
      replies: this.getBottleReplies(chosen.id, deviceId)
    };
  }

  public heartBottle(bottleId: string): Bottle | null {
    const bottle = this.data.bottles.find(b => b.id === bottleId);
    if (!bottle) return null;
    bottle.heartsCount = (bottle.heartsCount || 0) + 1;
    this.save();
    return bottle;
  }

  // --- Reports & Appeals ---
  public reportBottle(bottleId: string, reporterDevice: string, reason: string): { success: boolean } {
    const bottle = this.data.bottles.find(b => b.id === bottleId);
    if (!bottle) return { success: false };

    this.data.reports.push({
      id: 'rep-' + Date.now(),
      bottleId,
      reporterDevice,
      reason,
      createdAt: new Date().toISOString()
    });

    // When reported, automatically transition status to held pending review
    bottle.status = 'held';

    // Increase author device warning score
    const authorDev = this.getOrCreateDevice(bottle.authorDevice);
    authorDev.warningScore += 1;
    if (authorDev.warningScore >= 3) {
      authorDev.isLocked = true;
    }

    this.save();
    return { success: true };
  }

  public submitAppeal(deviceId: string, reason: string): Appeal {
    const appeal: Appeal = {
      id: 'app-' + Date.now(),
      deviceId,
      reason,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    this.data.appeals.push(appeal);
    this.save();
    return appeal;
  }

  // --- Daily Mood Tracking (SPEC & P1) ---
  public recordDailyMood(deviceId: string, mood: MoodType): {
    mood: MoodType;
    countToday: number;
    showCommunityCount: boolean;
    displayMessage: string;
  } {
    const today = new Date().toISOString().slice(0, 10);
    const existingIndex = this.data.moodLogs.findIndex(
      m => m.deviceId === deviceId && m.date === today
    );

    if (existingIndex >= 0) {
      this.data.moodLogs[existingIndex].mood = mood;
    } else {
      this.data.moodLogs.push({
        id: 'mood-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        deviceId,
        date: today,
        mood,
        createdAt: new Date().toISOString()
      });
    }
    this.save();

    return this.getMoodStats(mood, today);
  }

  public getMoodStats(mood: MoodType, dateStr?: string): {
    mood: MoodType;
    countToday: number;
    showCommunityCount: boolean;
    displayMessage: string;
  } {
    const today = dateStr || new Date().toISOString().slice(0, 10);
    const count = this.data.moodLogs.filter(
      m => m.date === today && m.mood === mood
    ).length;

    const showCommunityCount = count >= COMMUNITY_COUNT_THRESHOLD;
    const displayMessage = showCommunityCount
      ? `Hôm nay có ${count} người cũng thấy như bạn 🌊`
      : GENERIC_MOOD_SENTENCE;

    return {
      mood,
      countToday: count,
      showCommunityCount,
      displayMessage
    };
  }

  // --- Weekly Mood Wave & Journal Summary (P5) ---
  public getWeeklyMoodHistory(deviceId: string): WeeklyMoodData {
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const moodScoreMap: Record<MoodType, number> = {
      'Vui': 90,
      'Bình yên': 75,
      'Mệt': 50,
      'Lo âu': 35,
      'Cô đơn': 30,
      'Buồn': 20
    };

    const days: DayMoodPoint[] = [];
    const moodCounts: Partial<Record<MoodType, number>> = {};

    // 7 days ending today (6 days ago -> today)
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dateStr = d.toISOString().slice(0, 10);
      const dayOfWeek = dayNames[d.getDay()];

      const log = this.data.moodLogs.find(
        m => m.deviceId === deviceId && m.date === dateStr
      );

      const mood = log ? log.mood : null;
      if (mood) {
        moodCounts[mood] = (moodCounts[mood] || 0) + 1;
      }

      // Smooth wave score
      const score = mood ? moodScoreMap[mood] : 55 + Math.round(Math.sin(i) * 10);

      days.push({
        date: dateStr,
        dayOfWeek,
        mood,
        score
      });
    }

    // Determine dominant mood
    let dominantMood: MoodType | null = null;
    let maxCount = 0;
    for (const [m, count] of Object.entries(moodCounts)) {
      if (count && count > maxCount) {
        maxCount = count;
        dominantMood = m as MoodType;
      }
    }

    // Default title & badge based on dominant or latest mood
    let summaryTitle = 'Bình yên & Lắng đọng';
    let summaryBadge = 'êm ả';

    if (dominantMood === 'Vui') {
      summaryTitle = 'Lấp lánh & Hy vọng';
      summaryBadge = 'lấp lánh';
    } else if (dominantMood === 'Mệt') {
      summaryTitle = 'Thả lỏng & Nghỉ ngơi';
      summaryBadge = 'chùng chình';
    } else if (dominantMood === 'Lo âu') {
      summaryTitle = 'Sóng cồn dần lặng';
      summaryBadge = 'thanh thản';
    } else if (dominantMood === 'Buồn') {
      summaryTitle = 'Mưa đêm dần ngơi';
      summaryBadge = 'vỗ về';
    } else if (dominantMood === 'Cô đơn') {
      summaryTitle = 'Đồng điệu giữa biển khơi';
      summaryBadge = 'ấm áp';
    }

    return {
      days,
      dominantMood,
      summaryTitle,
      summaryBadge
    };
  }

  public getWarmRepliesReceived(deviceId: string): WarmReplyCard[] {
    const myBottleIds = new Set(
      this.data.bottles
        .filter(b => b.authorDevice === deviceId)
        .map(b => b.id)
    );

    const senderTags = [
      'Người gửi giấu tên • Vịnh Trăng Non',
      'Lữ khách phương Nam • Bờ Hải Đăng',
      'Người qua biển • Eo Gió',
      'Tri kỷ biển đêm • Đảo Vọng Cảnh',
      'Bạn nhỏ phương xa • Bến Bình Minh'
    ];

    const received = (this.data.replies || [])
      .filter(r => myBottleIds.has(r.bottleId) && !r.isHidden)
      .map((r, idx) => {
        const bottle = this.data.bottles.find(b => b.id === r.bottleId);
        const diffHours = Math.max(1, Math.round((Date.now() - new Date(r.createdAt).getTime()) / 3600000));
        const timeAgo = diffHours < 24 ? `${diffHours} giờ trước` : `${Math.floor(diffHours / 24)} ngày trước`;

        return {
          id: r.id,
          bottleId: r.bottleId,
          text: r.text,
          senderTag: senderTags[idx % senderTags.length],
          timeAgo,
          heartsCount: r.heartsCount || 16 + (idx * 4),
          createdAt: r.createdAt,
          bottleTopic: bottle?.topic
        };
      });

    // If author has no replies yet, provide initial soothing sea gifts
    if (received.length === 0) {
      return [
        {
          id: 'warm-sample-1',
          bottleId: 'sample-1',
          text: 'Cứ nghỉ ngơi đi nhé, giông bão qua rồi ngày mai biển lại hiền hoà thôi bạn ơi.',
          senderTag: 'Người gửi giấu tên • Vịnh Trăng Non',
          timeAgo: '2 ngày trước',
          heartsCount: 24,
          createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
          bottleTopic: 'Tâm sự'
        },
        {
          id: 'warm-sample-2',
          bottleId: 'sample-2',
          text: 'Dù hôm nay có chật vật thế nào, bạn cũng đã làm rất tốt rồi. Hãy ngủ một giấc thật ngon.',
          senderTag: 'Lữ khách phương Nam • Bờ Hải Đăng',
          timeAgo: 'Hôm qua',
          heartsCount: 18,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          bottleTopic: 'Bản thân'
        }
      ];
    }

    return received;
  }

  public thankWarmReply(replyId: string): boolean {
    const reply = (this.data.replies || []).find(r => r.id === replyId);
    if (reply) {
      reply.heartsCount = (reply.heartsCount || 0) + 1;
      this.save();
    }
    return true;
  }

  public getJournalSummary(deviceId: string): JournalSummary {
    const myBottles = this.data.bottles.filter(b => b.authorDevice === deviceId);
    const sentCount = myBottles.length;
    const driftingCount = myBottles.filter(b => b.status === 'drifting').length;

    let empathyCount = myBottles.reduce((acc, b) => acc + (b.heartsCount || 0), 0);
    const myBottleIds = new Set(myBottles.map(b => b.id));
    const repliesCount = (this.data.replies || []).filter(r => myBottleIds.has(r.bottleId)).length;
    empathyCount += repliesCount * 5;

    return {
      sentCount: sentCount || 1,
      driftingCount,
      empathyCount: Math.max(empathyCount, 12)
    };
  }

  // --- Admin Priority Queue & Decision Logs ---
  public getAdminQueue(): {
    bottle: Bottle;
    tier?: SafetyTier;
    matchedPattern?: string;
    reports: Report[];
    priority: number;
  }[] {
    const heldBottles = this.data.bottles.filter(b => b.status === 'held');
    const queue = heldBottles.map(bottle => {
      const bottleReports = this.data.reports.filter(r => r.bottleId === bottle.id);
      const safetyFlag = this.data.safetyFlags.find(f => f.targetId === bottle.id);
      const tier = bottle.safetyTier || safetyFlag?.tier;
      const matchedPattern = bottle.matchedSafetyPhrase || safetyFlag?.matchedPattern;

      let priority = 3;
      if (tier === 1) {
        priority = 1; // Highest priority for suicidal/self-harm risk
      } else if (bottleReports.length > 0) {
        priority = 2; // User-reported violations
      }

      return {
        bottle,
        tier,
        matchedPattern,
        reports: bottleReports,
        priority
      };
    });

    // Tier 1 items first, then FIFO by createdAt
    return queue.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      return new Date(a.bottle.createdAt).getTime() - new Date(b.bottle.createdAt).getTime();
    });
  }

  public makeAdminDecision(params: {
    bottleId: string;
    adminId?: string;
    decision: 'approve' | 'keep_held' | 'remove';
    reason: string;
  }): { success: boolean; bottle: Bottle; log: DecisionLog } {
    const bottle = this.data.bottles.find(b => b.id === params.bottleId);
    if (!bottle) {
      throw new Error('Không tìm thấy chai thư cần xem xét');
    }

    if (params.decision === 'approve') {
      bottle.status = 'drifting';
    } else if (params.decision === 'keep_held') {
      bottle.status = 'held';
    } else if (params.decision === 'remove') {
      bottle.status = 'removed';
    }

    // Update safety flags if any
    const flags = this.data.safetyFlags.filter(f => f.targetId === bottle.id);
    flags.forEach(f => {
      f.status = params.decision === 'approve' ? 'approved' : 'rejected';
    });

    const log: DecisionLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      bottleId: bottle.id,
      adminId: params.adminId || 'admin-system',
      decision: params.decision,
      reason: params.reason || 'Xem xét an toàn nội dung',
      timestamp: new Date().toISOString()
    };

    if (!this.data.decisionLogs) {
      this.data.decisionLogs = [];
    }
    this.data.decisionLogs.push(log);
    this.save();

    return { success: true, bottle, log };
  }

  public getDecisionLogs(): DecisionLog[] {
    return [...(this.data.decisionLogs || [])].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  public getActiveDriftBottlesCount(): number {
    const now = new Date().toISOString();
    return this.data.bottles.filter(b => b.status === 'drifting' && b.expiresAt > now).length;
  }

  // --- Daily 03:00 Reset Cron ---
  public dailyReset(): { expiredCount: number; timestamp: string } {
    const now = new Date().toISOString();
    let expiredCount = 0;

    for (const b of this.data.bottles) {
      if (b.status === 'drifting' && b.expiresAt <= now) {
        if (b.mode === 'journey' || b.allowFar) {
          b.status = 'docked';
        } else {
          b.status = 'expired';
        }
        expiredCount++;
      }
    }

    this.data.lastResetDate = now;
    this.save();
    return { expiredCount, timestamp: now };
  }

  // --- Global Chat Operations (Trò chuyện trên biển) ---
  public getGlobalChatMessages(limit = 40): GlobalChatMessage[] {
    if (!this.data.globalChatMessages) {
      this.data.globalChatMessages = [];
      this.save();
    }

    return [...this.data.globalChatMessages]
      .filter(m => !m.isReported)
      .slice(-limit);
  }

  public sendGlobalChatMessage(params: {
    authorDevice: string;
    text: string;
    nickname?: string;
  }): GlobalChatMessage {
    if (!this.data.globalChatMessages) {
      this.data.globalChatMessages = [];
    }
    const cleanText = params.text.trim().slice(0, 300);
    const msg: GlobalChatMessage = {
      id: 'chat-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      authorDevice: params.authorDevice,
      nickname: params.nickname?.trim().slice(0, 20) || undefined,
      text: cleanText,
      createdAt: new Date().toISOString(),
      heartsCount: 0
    };
    this.data.globalChatMessages.push(msg);
    if (this.data.globalChatMessages.length > 200) {
      this.data.globalChatMessages = this.data.globalChatMessages.slice(-200);
    }
    this.save();
    return msg;
  }

  public deleteGlobalChatMessage(messageId: string, deviceId: string): boolean {
    if (!this.data.globalChatMessages) return false;
    const idx = this.data.globalChatMessages.findIndex(
      m => m.id === messageId && m.authorDevice === deviceId
    );
    if (idx !== -1) {
      this.data.globalChatMessages.splice(idx, 1);
      this.save();
      return true;
    }
    return false;
  }

  public heartGlobalChatMessage(messageId: string): number {
    if (!this.data.globalChatMessages) return 0;
    const msg = this.data.globalChatMessages.find(m => m.id === messageId);
    if (msg) {
      msg.heartsCount = (msg.heartsCount || 0) + 1;
      this.save();
      return msg.heartsCount;
    }
    return 0;
  }

  public reportGlobalChatMessage(messageId: string): boolean {
    if (!this.data.globalChatMessages) return false;
    const msg = this.data.globalChatMessages.find(m => m.id === messageId);
    if (msg) {
      msg.isReported = true;
      this.save();
      return true;
    }
    return false;
  }

  // --- Sea Announcement & Community Bulletin ---
  public getActiveSeaAnnouncement(): SeaAnnouncement | null {
    if (this.data.seaAnnouncements && this.data.seaAnnouncements.length > 0) {
      const active = this.data.seaAnnouncements.find(a => a.active);
      if (active) return active;
      // When announcements exist in DB but none is marked active, strictly return null
      return null;
    }

    // Default template if DB was never configured
    return null;
  }

  public getLatestSeaAnnouncement(): SeaAnnouncement {
    if (this.data.seaAnnouncements && this.data.seaAnnouncements.length > 0) {
      return this.data.seaAnnouncements[0];
    }

    const realDriftCount = this.getActiveDriftBottlesCount();
    const defaultAnn: SeaAnnouncement = {
      id: 'sea-bulletin-live',
      title: 'Bản tin biển đêm',
      content: realDriftCount > 0
        ? `Đêm nay đại dương đang chở ${realDriftCount} bức thư trôi dạt. Chúc bạn tìm thấy một chốn bình yên.`
        : 'Biển đêm tĩnh lặng, chưa có lá thư nào trôi dạt. Hãy là người đầu tiên gửi gắm tâm tình.',
      type: 'notice',
      reactions: { heart: 0, wave: 0, sparkle: 0 },
      active: true,
      createdAt: new Date().toISOString()
    };
    return defaultAnn;
  }

  public updateSeaAnnouncement(params: {
    id?: string;
    title: string;
    content: string;
    type?: 'notice' | 'poll';
    active?: boolean;
    resetReactions?: boolean;
  }): SeaAnnouncement {
    if (!this.data.seaAnnouncements) {
      this.data.seaAnnouncements = [];
    }

    const annId = params.id || 'sea-bulletin-' + Date.now();
    let existing = this.data.seaAnnouncements.find(a => a.id === annId);

    if (existing) {
      existing.title = params.title.trim();
      existing.content = params.content.trim();
      if (params.type) existing.type = params.type;
      if (params.active !== undefined) existing.active = params.active;
      if (params.resetReactions) {
        existing.reactions = { heart: 0, wave: 0, sparkle: 0 };
      }
    } else {
      if (params.active) {
        this.data.seaAnnouncements.forEach(a => {
          a.active = false;
        });
      }
      existing = {
        id: annId,
        title: params.title.trim(),
        content: params.content.trim(),
        type: params.type || 'notice',
        reactions: { heart: 0, wave: 0, sparkle: 0 },
        active: params.active !== undefined ? params.active : true,
        createdAt: new Date().toISOString()
      };
      this.data.seaAnnouncements.unshift(existing);
    }

    this.save();
    return existing;
  }

  public getAllSeaAnnouncements(): SeaAnnouncement[] {
    return this.data.seaAnnouncements || [];
  }

  public reactSeaAnnouncement(announcementId: string, reaction: 'heart' | 'wave' | 'sparkle'): { heart: number; wave: number; sparkle: number } {
    const ann = this.data.seaAnnouncements?.find(a => a.id === announcementId) || this.getActiveSeaAnnouncement();
    if (ann && ann.reactions) {
      ann.reactions[reaction] = (ann.reactions[reaction] || 0) + 1;
      this.save();
      return ann.reactions;
    }
    return { heart: 0, wave: 0, sparkle: 0 };
  }

  // Support Tickets API matching thutrongchai.pages.dev
  public createSupportTicket(params: { deviceId: string; topic: string; content: string }): SupportTicket {
    if (!this.data.supportTickets) {
      this.data.supportTickets = [];
    }

    const today = new Date().toISOString().slice(0, 10);
    const todayTickets = this.data.supportTickets.filter(
      t => t.deviceId === params.deviceId && t.createdAt.startsWith(today)
    );

    if (todayTickets.length >= 2) {
      throw new Error('Hết lượt gửi hôm nay (2/2). Vui lòng thử lại vào ngày mai!');
    }

    const ticket: SupportTicket = {
      id: 'ticket-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      deviceId: params.deviceId,
      topic: params.topic.trim(),
      content: params.content.trim(),
      status: 'open',
      createdAt: new Date().toISOString()
    };

    this.data.supportTickets.unshift(ticket);
    this.save();
    return ticket;
  }

  public getSupportTickets(deviceId: string): SupportTicket[] {
    if (!this.data.supportTickets) return [];
    return this.data.supportTickets.filter(t => t.deviceId === deviceId);
  }

  public getSupportQuota(deviceId: string): { usedToday: number; maxPerDay: number; remaining: number } {
    if (!this.data.supportTickets) return { usedToday: 0, maxPerDay: 2, remaining: 2 };
    const today = new Date().toISOString().slice(0, 10);
    const usedToday = this.data.supportTickets.filter(
      t => t.deviceId === deviceId && t.createdAt.startsWith(today)
    ).length;
    return {
      usedToday,
      maxPerDay: 2,
      remaining: Math.max(0, 2 - usedToday)
    };
  }

  // For testing: reset to seed
  public resetToSeed() {
    this.data = getInitialData();
    // Seed candidate bottles specifically for automated test suites
    const now = new Date().toISOString();
    this.data.bottles = [
      {
        id: 'test-seed-bottle-1',
        authorDevice: 'system-seed-1',
        text: 'Thư mẫu kiểm thử tự động 1',
        topic: 'Cô đơn',
        mood: 'Buồn',
        mode: 'normal',
        status: 'drifting',
        hopsCount: 0,
        allowShare: true,
        isSensitive: false,
        expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: now,
        heartsCount: 0
      },
      {
        id: 'test-seed-bottle-2',
        authorDevice: 'system-seed-2',
        text: 'Thư mẫu kiểm thử tự động 2',
        topic: 'Bản thân',
        mood: 'Bình yên',
        mode: 'normal',
        status: 'drifting',
        hopsCount: 0,
        allowShare: true,
        isSensitive: false,
        expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: now,
        heartsCount: 0
      }
    ];
    this.save();
  }
}

// Singleton instance
export const db = new Database();
