import * as Haptics from 'expo-haptics';

export class SoundService {
  public static async triggerGentleTap() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Ignored on unsupported devices or simulator
    }
  }

  public static async triggerPlungeHaptic() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setTimeout(async () => {
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch {}
      }, 150);
    } catch {}
  }

  public static async triggerCorkPopHaptic() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid || Haptics.ImpactFeedbackStyle.Heavy);
      setTimeout(async () => {
        try {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {}
      }, 100);
    } catch {}
  }

  public static async triggerSuccessHaptic() {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  }
}
