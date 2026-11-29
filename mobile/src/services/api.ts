import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bottle, GlobalChatMessage, SeaAnnouncement, JournalSummary, TopicType, MoodType } from '../types';

// In development on Android Emulator use 10.0.2.2, on iOS Simulator use localhost, or real device with machine LAN IP.
export const API_BASE_URL = 'http://localhost:3000/api';
const DEVICE_KEY = '@thutrongchai_device_id';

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

  // --- Fish Bottle ---
  public static async fishBottle(topic?: TopicType): Promise<{ bottle: Bottle | null; message?: string }> {
    const deviceId = await this.getDeviceId();
    const query = new URLSearchParams({
      action: 'fish',
      deviceId,
      ...(topic ? { topic } : {})
    });
    const res = await fetch(`${API_BASE_URL}/bottles?${query.toString()}`);
    if (!res.ok) {
      throw new Error('Không thể vớt chai vào lúc này');
    }
    return res.json();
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
