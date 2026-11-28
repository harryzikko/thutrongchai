import fs from 'fs';
import path from 'path';
import { Bottle, Device, MoodLog, SeenBottle, Report, Appeal, SafetyFlag, MoodType, TopicType } from './types';
import { COMMUNITY_COUNT_THRESHOLD, GENERIC_MOOD_SENTENCE } from './constants';

interface DatabaseSchema {
  devices: Device[];
  bottles: Bottle[];
  seenBottles: SeenBottle[];
  moodLogs: MoodLog[];
  reports: Report[];
  appeals: Appeal[];
  safetyFlags: SafetyFlag[];
  lastResetDate?: string;
}

const DB_FILE = path.join(process.cwd(), 'data', 'database.json');

function getInitialData(): DatabaseSchema {
  const now = new Date().toISOString();
  return {
    devices: [],
    bottles: [
      {
        id: 'seed-bottle-1',
        authorDevice: 'system-seed-1',
        text: 'Đêm nay thành phố mưa to lắm. Mình vừa kết thúc một ngày dài kiệt sức và cảm thấy dường như không ai hiểu những gì mình đang chịu đựng. Đôi khi chỉ ước có một nơi để thốt ra tiếng thở dài mà không sợ bị phán xét. Nếu bạn cũng đang thức muộn như mình, mong bạn đừng quá khắt khe với bản thân...',
        topic: 'Cô đơn',
        mood: 'Buồn',
        mode: 'normal',
        status: 'drifting',
        hopsCount: 0,
        allowShare: true,
        isSensitive: false,
        expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: now,
        heartsCount: 24
      },
      {
        id: 'seed-bottle-2',
        authorDevice: 'system-seed-2',
        text: 'Mọi chuyện rồi sẽ nhẹ nhõm như bọt sóng, đêm nay bạn cứ yên tâm ngủ ngon nhé. Ngày mai sẽ là một ngày dịu dàng hơn.',
        topic: 'Bản thân',
        mood: 'Bình yên',
        mode: 'normal',
        status: 'drifting',
        hopsCount: 0,
        allowShare: true,
        isSensitive: false,
        expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: now,
        heartsCount: 42
      },
      {
        id: 'seed-bottle-3',
        authorDevice: 'system-seed-3',
        text: 'Sợ những kỳ vọng và áp lực công việc đang đè nặng lên vai. Thả một chút bấp bênh này vào biển để mai thức dậy lòng thanh thản hơn.',
        topic: 'Công việc',
        mood: 'Mệt',
        mode: 'normal',
        status: 'drifting',
        hopsCount: 0,
        allowShare: false,
        isSensitive: false,
        expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: now,
        heartsCount: 15
      }
    ],
    seenBottles: [],
    moodLogs: [],
    reports: [],
    appeals: [],
    safetyFlags: []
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
    allowShare: boolean;
    mode?: 'normal' | 'journey' | 'timed';
  }): Bottle {
    const { isLocked, reason } = this.checkDeviceLock(params.authorDevice);
    if (isLocked) {
      throw new Error(reason || 'Thiết bị đang bị khóa.');
    }

    const bottle: Bottle = {
      id: 'bottle-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8),
      authorDevice: params.authorDevice,
      text: params.text.trim(),
      topic: params.topic,
      mood: params.mood,
      mode: params.mode || 'normal',
      status: 'drifting',
      hopsCount: 0,
      allowShare: !!params.allowShare,
      isSensitive: false,
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      createdAt: new Date().toISOString(),
      heartsCount: 0
    };

    this.data.bottles.unshift(bottle);
    this.save();
    return bottle;
  }

  public getBottleById(id: string): Bottle | undefined {
    return this.data.bottles.find(b => b.id === id);
  }

  public fishBottle(deviceId: string, topicFilter?: string): Bottle | null {
    const { isLocked } = this.checkDeviceLock(deviceId);
    if (isLocked) return null;

    const seenIds = new Set(
      this.data.seenBottles
        .filter(s => s.deviceId === deviceId)
        .map(s => s.bottleId)
    );

    // Candidates:
    // 1. status is 'drifting'
    // 2. not authored by this device
    // 3. not seen before by this device
    // 4. not expired
    // 5. matches topic filter (if specified and not 'all')
    const now = new Date().toISOString();
    let candidates = this.data.bottles.filter(b => {
      if (b.status !== 'drifting') return false;
      if (b.authorDevice === deviceId) return false;
      if (seenIds.has(b.id)) return false;
      if (b.expiresAt < now) return false;
      if (topicFilter && topicFilter !== 'Tất cả' && topicFilter !== 'all' && b.topic !== topicFilter) {
        return false;
      }
      return true;
    });

    if (candidates.length === 0) {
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

    return chosen;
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
        b.status = 'expired';
        expiredCount++;
      }
    }

    this.data.lastResetDate = now;
    this.save();
    return { expiredCount, timestamp: now };
  }

  // For testing: reset to seed
  public resetToSeed() {
    this.data = getInitialData();
    this.save();
  }
}

// Singleton instance
export const db = new Database();
