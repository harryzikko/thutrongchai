import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserQuota } from '../types';

const STORAGE_KEY = '@thutrongchai_user_quota';

const DEFAULT_QUOTA: UserQuota = {
  freeFishesRemaining: 5,
  isLighthouseKeeper: false,
  unlockedBottlesCount: 0,
  equippedSkin: 'default',
  equippedParchment: 'default',
  lastQuotaResetDate: new Date().toISOString().slice(0, 10)
};

export class MonetizationService {
  public static async getQuota(): Promise<UserQuota> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const today = new Date().toISOString().slice(0, 10);
      if (!raw) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_QUOTA));
        return DEFAULT_QUOTA;
      }
      const data: UserQuota = JSON.parse(raw);
      // Reset daily quota at midnight
      if (data.lastQuotaResetDate !== today) {
        data.freeFishesRemaining = data.isLighthouseKeeper ? 9999 : 5;
        data.lastQuotaResetDate = today;
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
      return data;
    } catch {
      return DEFAULT_QUOTA;
    }
  }

  public static async canFish(): Promise<{ allowed: boolean; remaining: number; isVip: boolean }> {
    const quota = await this.getQuota();
    if (quota.isLighthouseKeeper) {
      return { allowed: true, remaining: 9999, isVip: true };
    }
    return {
      allowed: quota.freeFishesRemaining > 0,
      remaining: quota.freeFishesRemaining,
      isVip: false
    };
  }

  public static async consumeFish(): Promise<number> {
    const quota = await this.getQuota();
    if (quota.isLighthouseKeeper) return 9999;
    quota.freeFishesRemaining = Math.max(0, quota.freeFishesRemaining - 1);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(quota));
    return quota.freeFishesRemaining;
  }

  /**
   * Watch Rewarded Ad (Google AdMob / Simulated in dev)
   * Awards +3 free fishings
   */
  public static async watchRewardedAdForQuota(): Promise<{ success: boolean; newRemaining: number }> {
    // In production, triggers native Google Mobile Ads RewardedAd
    // Here simulates high-integrity 1.5s ad watch
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const quota = await this.getQuota();
    quota.freeFishesRemaining += 3;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(quota));
    return { success: true, newRemaining: quota.freeFishesRemaining };
  }

  /**
   * Upgrade to VIP "Người Giữ Hải Đăng"
   */
  public static async purchaseLighthouseKeeperSubscription(): Promise<boolean> {
    const quota = await this.getQuota();
    quota.isLighthouseKeeper = true;
    quota.freeFishesRemaining = 9999;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(quota));
    return true;
  }
}
