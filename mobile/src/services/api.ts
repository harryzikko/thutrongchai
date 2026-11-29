import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bottle, GlobalChatMessage, SeaAnnouncement, JournalSummary, TopicType, MoodType } from '../types';

// In development on Android Emulator use 10.0.2.2, on iOS Simulator use localhost, or real device with machine LAN IP.
export const API_BASE_URL = 'http://localhost:3000/api';
const DEVICE_KEY = '@thutrongchai_device_id';

const OFFLINE_BOTTLES: Bottle[] = [
  {
    id: 'offline_b1',
    authorDevice: 'dev_ocean_whisper_01',
    text: 'Hôm nay đi làm về muộn, ngắm nhìn dòng xe tấp nập dưới mưa tự nhiên thấy lòng chùng xuống. Viết vài dòng thả vào biển, mong ai đó nhặt được cũng sẽ thấy bớt cô đơn tối nay.',
    topic: 'Cô đơn',
    mood: 'Cô đơn',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 3,
    allowShare: true,
    isSensitive: false,
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    replies: [
      {
        id: 'rep_1',
        bottleId: 'offline_b1',
        authorDevice: 'stranger_hcm',
        text: 'Cố lên bạn nhé, uống một cốc trà ấm và ngủ một giấc thật ngon nha.',
        isHidden: false,
        createdAt: new Date().toISOString()
      }
    ]
  },
  {
    id: 'offline_b2',
    authorDevice: 'dev_ocean_whisper_02',
    text: 'Áp lực KPI và những buổi họp dồn dập khiến mình nghẹt thở cả tuần nay. Chỉ ước được ra bờ biển ngồi yên nghe sóng vỗ một buổi chiều.',
    topic: 'Công việc',
    mood: 'Mệt',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowShare: true,
    isSensitive: false,
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    replies: []
  },
  {
    id: 'offline_b3',
    authorDevice: 'dev_ocean_whisper_03',
    text: 'Tình cảm ba năm cuối cùng cũng dừng lại. Không cãi vã, chỉ là khoảng cách ngày một xa. Chúc người ấy luôn hạnh phúc trên con đường phía trước.',
    topic: 'Tình cảm',
    mood: 'Buồn',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 5,
    allowShare: true,
    isSensitive: false,
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    replies: []
  }
];

export class ApiService {
  private static cachedDeviceId: string | null = null;

  public static async getDeviceId(): Promise<string> {
    if (this.cachedDeviceId) return this.cachedDeviceId;
    try {
      let id = await AsyncStorage.getItem(DEVICE_KEY);
      if (!id) {
        id = 'dev_native_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
        await AsyncStorage.setItem(DEVICE_KEY, id);
      }
      this.cachedDeviceId = id;
      return id;
    } catch {
      return 'dev_native_fallback';
    }
  }

  // --- Drift Count ---
  public static async getDriftCount(): Promise<number> {
    try {
      const res = await fetch(`${API_BASE_URL}/bottles?action=count`);
      if (res.ok) {
        const data = await res.json();
        if (typeof data.activeCount === 'number') return data.activeCount;
      }
    } catch {
      // Fallback
    }
    return 128;
  }

  // --- Fish Bottle ---
  public static async fishBottle(topic?: TopicType): Promise<{ bottle: Bottle | null; message?: string }> {
    const deviceId = await this.getDeviceId();
    const query = new URLSearchParams({
      action: 'fish',
      deviceId,
      ...(topic ? { topic } : {})
    });
    try {
      const res = await fetch(`${API_BASE_URL}/bottles?${query.toString()}`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Offline fallback: pull a soothing bottle from local current
    }

    const filtered = topic ? OFFLINE_BOTTLES.filter(b => b.topic === topic) : OFFLINE_BOTTLES;
    const picked = filtered.length > 0 ? filtered[Math.floor(Math.random() * filtered.length)] : OFFLINE_BOTTLES[0];
    return { bottle: picked };
  }

  // --- Create Bottle ---
  public static async createBottle(params: {
    text: string;
    topic: TopicType;
    mood: MoodType;
    mode: 'normal' | 'journey' | 'timed';
    durationDays?: number;
    openAt?: string;
    allowShare?: boolean;
    allowFar?: boolean;
    nickname?: string;
  }): Promise<{ success: boolean; bottle: Bottle; caring?: boolean; recoveryCode?: string }> {
    const deviceId = await this.getDeviceId();
    const res = await fetch(`${API_BASE_URL}/bottles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        authorDevice: deviceId
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Lỗi gửi chai thư');
    }
    return data;
  }

  // --- Timed Bottles ---
  public static async getTimedBottles(): Promise<{ bottles: Bottle[] }> {
    const deviceId = await this.getDeviceId();
    const res = await fetch(`${API_BASE_URL}/bottles/timed?deviceId=${deviceId}`);
    if (!res.ok) throw new Error('Không thể tải chai hẹn giờ');
    return res.json();
  }

  public static async openTimedBottle(bottleId: string, reflectionResponse?: string): Promise<{ bottle: Bottle }> {
    const deviceId = await this.getDeviceId();
    const res = await fetch(`${API_BASE_URL}/bottles/timed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'open',
        deviceId,
        bottleId,
        reflectionResponse
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Chưa đến lúc mở chai này');
    return data;
  }

  public static async restoreTimedBottle(recoveryCode: string): Promise<{ bottle: Bottle }> {
    const deviceId = await this.getDeviceId();
    const res = await fetch(`${API_BASE_URL}/bottles/timed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'restore',
        deviceId,
        recoveryCode
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Mã khôi phục không đúng');
    return data;
  }

  // --- Global Ocean Chat ---
  public static async getGlobalChat(): Promise<{ messages: GlobalChatMessage[] }> {
    const res = await fetch(`${API_BASE_URL}/chat`);
    if (!res.ok) throw new Error('Không thể tải phòng trò chuyện');
    return res.json();
  }

  public static async sendGlobalChat(text: string, nickname?: string): Promise<{ message: GlobalChatMessage }> {
    const deviceId = await this.getDeviceId();
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorDevice: deviceId,
        text,
        nickname
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Không thể gửi tin nhắn');
    return data;
  }

  // --- Sea Announcement ---
  public static async getSeaAnnouncement(): Promise<{ announcement: SeaAnnouncement | null }> {
    const res = await fetch(`${API_BASE_URL}/announcement`);
    if (!res.ok) return { announcement: null };
    return res.json();
  }

  public static async reactAnnouncement(reaction: 'heart' | 'wave' | 'sparkle'): Promise<void> {
    await fetch(`${API_BASE_URL}/announcement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'react', reaction })
    });
  }

  // --- Journal & Mood Wave ---
  public static async getJournalSummary(): Promise<JournalSummary> {
    const deviceId = await this.getDeviceId();
    const res = await fetch(`${API_BASE_URL}/journal?deviceId=${deviceId}`);
    if (!res.ok) throw new Error('Không thể tải nhật ký cảm xúc');
    return res.json();
  }

  // --- Reply to Bottle ---
  public static async replyBottle(bottleId: string, text: string): Promise<void> {
    const deviceId = await this.getDeviceId();
    const res = await fetch(`${API_BASE_URL}/bottles/${bottleId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorDevice: deviceId,
        text
      })
    });
    if (!res.ok) throw new Error('Không thể gửi hồi âm');
  }
}
