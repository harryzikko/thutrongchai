import React, { useState, useEffect, useRef, Component, ErrorInfo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  Pressable,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { OceanWorld } from './src/components/OceanWorld';
import { NetFishingOverlay } from './src/components/NetFishingOverlay';
import { WriteBottleModal } from './src/components/WriteBottleModal';
import { OpenBottleModal } from './src/components/OpenBottleModal';
import { TimedBottlesModal } from './src/components/TimedBottlesModal';
import { GlobalChatModal } from './src/components/GlobalChatModal';
import { JournalModal } from './src/components/JournalModal';
import { LighthouseStoreModal } from './src/components/LighthouseStoreModal';
import { MoodSheetModal, MoodOption } from './src/components/MoodSheetModal';
import { SeaAnnouncementBanner } from './src/components/SeaAnnouncementBanner';

import { ApiService } from './src/services/api';
import { SoundService } from './src/services/soundService';
import { MonetizationService } from './src/services/monetizationService';
import { Bottle, UserQuota } from './src/types';

// Prevent native splash screen from hiding before initial JS setup completes
SplashScreen.preventAutoHideAsync().catch(() => {});

const { width } = Dimensions.get('window');

class ErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('App crashed caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: '#030818', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: '#8fe3f0', fontSize: 18, fontWeight: '700', marginBottom: 12 }}>Đại dương đang tĩnh lặng...</Text>
          <Text style={{ color: 'rgba(207, 230, 245, 0.7)', fontSize: 13, textAlign: 'center', marginBottom: 24 }}>
            Đã có một sự cố nhỏ ngoài khơi xa. Hãy bấm nút bên dưới để khôi phục lại dòng hải lưu.
          </Text>
          <Pressable
            onPress={() => this.setState({ hasError: false, error: null })}
            style={{ backgroundColor: '#8fe3f0', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 }}
          >
            <Text style={{ color: '#030818', fontWeight: '700' }}>Tải lại</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

function InnerOceanApp() {
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
  });
  const [timeoutPassed, setTimeoutPassed] = useState(false);

  useEffect(() => {
    // Safety fallback: if font loading takes > 800ms, proceed to show the app anyway!
    const timer = setTimeout(() => setTimeoutPassed(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const isReady = fontsLoaded || !!fontError || timeoutPassed;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  // Modal Visibility State
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [isFishingActive, setIsFishingActive] = useState(false);
  const [fishedBottle, setFishedBottle] = useState<Bottle | null>(null);
  const [isTimedOpen, setIsTimedOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  const [isMoodSheetOpen, setIsMoodSheetOpen] = useState(false);

  // Dynamic ocean stats matching web
  const [driftCount, setDriftCount] = useState(128);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  // Quota state
  const [quota, setQuota] = useState<UserQuota | null>(null);

  const refreshQuota = async () => {
    try {
      const q = await MonetizationService.getQuota();
      setQuota(q);
    } catch {
      // Keep default
    }
  };

  useEffect(() => {
    refreshQuota();
    // Fetch live drift count from backend
    ApiService.getDriftCount()
      .then((count) => {
        if (count && count > 0) setDriftCount(count);
      })
      .catch(() => {});
  }, []);

  const handleTriggerFish = async () => {
    SoundService.triggerGentleTap();

    // Check Monetization Quota
    const check = await MonetizationService.canFish();
    if (!check.allowed) {
      Alert.alert(
        'Hết lượt vớt hôm nay',
        'Mặt biển đã tĩnh lặng. Bạn có thể mở Ngọn Hải Đăng để nhận thêm lượt hoặc đăng ký Người Giữ Hải Đăng.',
        [
          { text: 'Để sau', style: 'cancel' },
          { text: 'Mở Hải Đăng', onPress: () => setIsStoreOpen(true) },
        ]
      );
      return;
    }

    // Deduct quota
    await MonetizationService.consumeFish();
    await refreshQuota();

    // Start native net fishing animation
    setIsFishingActive(true);
  };

  const handleFishingAnimationComplete = async () => {
    setIsFishingActive(false);
    try {
      const res = await ApiService.fishBottle();
      if (res.bottle) {
        SoundService.triggerCorkPopHaptic();
        setFishedBottle(res.bottle);
      } else {
        Alert.alert(
          'Mặt biển tĩnh lặng',
          res.message || 'Chưa tìm thấy lá thư nào ngoài khơi xa lúc này. Hãy quay lại sau nhé.'
        );
      }
    } catch (err: any) {
      Alert.alert('Lỗi', err.message || 'Không thể vớt chai');
    }
  };

  const handleMoodSelect = (mood: MoodOption) => {
    setSelectedMood(mood.label);
    setIsMoodSheetOpen(false);
  };

  if (!isReady) {
    return <View style={{ flex: 1, backgroundColor: '#030818' }} />;
  }

  return (
    <OceanWorld>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        {/* Top Floating Actions Bar matching Web */}
        <View style={styles.topBar}>
          {/* Brand Beacon Dot & Label */}
          <View style={styles.brandContainer}>
            <View style={styles.beaconDot} />
            <Text style={styles.brandTitle}>Thư Trong Chai</Text>
          </View>

          {/* Floating Glassmorphism Circular Action Buttons */}
          <View style={styles.topRightActions}>
            {/* 1. Global Chat (Biển đêm) */}
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => {
                SoundService.triggerGentleTap();
                setIsChatOpen(true);
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="chatbubbles-outline" size={17} color="#8fe3f0" />
              <View style={styles.unreadDot} />
            </TouchableOpacity>

            {/* 2. Journal & Chest (Nhật ký) */}
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => {
                SoundService.triggerGentleTap();
                setIsJournalOpen(true);
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="book-outline" size={17} color="#fef08a" />
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>1</Text>
              </View>
            </TouchableOpacity>

            {/* 3. Timed Bottles (Hẹn giờ) */}
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => {
                SoundService.triggerGentleTap();
                setIsTimedOpen(true);
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="hourglass-outline" size={17} color="#cfe6f5" />
            </TouchableOpacity>

            {/* 4. Lighthouse Store & VIP Quota */}
            <TouchableOpacity
              style={[styles.circleBtn, quota?.isLighthouseKeeper && styles.circleBtnVip]}
              onPress={() => {
                SoundService.triggerGentleTap();
                setIsStoreOpen(true);
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name={quota?.isLighthouseKeeper ? 'sparkles' : 'flash-outline'}
                size={16}
                color={quota?.isLighthouseKeeper ? '#fbbf24' : '#8fe3f0'}
              />
              <View style={styles.quotaBadge}>
                <Text style={styles.quotaBadgeText}>
                  {quota?.isLighthouseKeeper ? '∞' : (quota?.freeFishesRemaining ?? 5)}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Poetic Center Header matching Web */}
        <View style={styles.centerHeaderContainer} pointerEvents="box-none">
          <Text style={styles.mainTitle}>Thư Trong Chai</Text>
          <Text style={styles.mainSubtitle}>Nói với biển cả. Sẽ không ai biết là bạn.</Text>

          {/* Live Drift Status Pill */}
          <View style={styles.driftPill}>
            <Text style={{ fontSize: 13 }}>🌊</Text>
            <Text style={styles.driftPillText}>{driftCount} chai đang trôi</Text>
          </View>

          {/* Mood Check-in Pill */}
          <TouchableOpacity
            style={styles.moodPill}
            onPress={() => {
              SoundService.triggerGentleTap();
              setIsMoodSheetOpen(true);
            }}
            activeOpacity={0.85}
          >
            <Text style={{ fontSize: 13 }}>🌿</Text>
            <Text style={styles.moodPillText}>
              {selectedMood ? `Tâm trạng: ${selectedMood}` : 'Hôm nay bạn thế nào?'}
            </Text>
            <Ionicons name="chevron-down" size={12} color="#8fe3f0" style={{ opacity: 0.7 }} />
          </TouchableOpacity>

          {/* Sea Announcement Banner (active only) */}
          <SeaAnnouncementBanner />
        </View>

        {/* Bottom Grand Action Buttons matching Web */}
        <View style={styles.bottomControls}>
          {/* Thả xuống biển */}
          <TouchableOpacity
            style={styles.mainActionBtn}
            onPress={() => {
              SoundService.triggerGentleTap();
              setIsWriteOpen(true);
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.mainActionBtnText}>Thả xuống biển</Text>
          </TouchableOpacity>

          {/* Vớt một chai */}
          <TouchableOpacity
            style={styles.mainActionBtn}
            onPress={handleTriggerFish}
            activeOpacity={0.85}
          >
            <Text style={styles.mainActionBtnText}>Vớt một chai</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Net Fishing Fullscreen Overlay */}
      <NetFishingOverlay
        visible={isFishingActive}
        onAnimationComplete={handleFishingAnimationComplete}
      />

      {/* Write Bottle Modal */}
      <WriteBottleModal
        visible={isWriteOpen}
        onClose={() => setIsWriteOpen(false)}
        onSuccess={() => {
          refreshQuota();
          setDriftCount((prev) => prev + 1);
        }}
      />

      {/* Open Bottle Modal */}
      <OpenBottleModal
        visible={!!fishedBottle}
        bottle={fishedBottle}
        onClose={() => setFishedBottle(null)}
      />

      {/* Timed Bottles Modal */}
      <TimedBottlesModal
        visible={isTimedOpen}
        onClose={() => setIsTimedOpen(false)}
      />

      {/* Global Ocean Chat Modal */}
      <GlobalChatModal
        visible={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />

      {/* Journal & Mood Wave Modal */}
      <JournalModal
        visible={isJournalOpen}
        onClose={() => setIsJournalOpen(false)}
      />

      {/* Lighthouse Store & Monetization Modal */}
      <LighthouseStoreModal
        visible={isStoreOpen}
        onClose={() => setIsStoreOpen(false)}
        onQuotaUpdated={refreshQuota}
      />

      {/* Mood Selection Bottom Sheet Modal */}
      <MoodSheetModal
        visible={isMoodSheetOpen}
        selectedMood={selectedMood}
        onSelectMood={handleMoodSelect}
        onClose={() => setIsMoodSheetOpen(false)}
      />
    </OceanWorld>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <InnerOceanApp />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    zIndex: 20,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  beaconDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#8fe3f0',
    shadowColor: '#8fe3f0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  brandTitle: {
    color: '#cfe6f5',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
    opacity: 0.85,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(21, 46, 78, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000c1c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  circleBtnVip: {
    borderColor: 'rgba(251, 191, 36, 0.65)',
    backgroundColor: 'rgba(40, 30, 15, 0.85)',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00e5ff',
    borderWidth: 1.5,
    borderColor: '#091730',
  },
  countBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#29b6f6',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  countBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  quotaBadge: {
    position: 'absolute',
    top: -3,
    right: -4,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#0ea5e9',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  quotaBadgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '700',
  },
  centerHeaderContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    zIndex: 10,
  },
  mainTitle: {
    fontFamily: 'serif',
    fontSize: 32,
    fontWeight: '400',
    color: '#cfe6f5',
    letterSpacing: 1.2,
    textAlign: 'center',
    textShadowColor: 'rgba(143, 227, 240, 0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  mainSubtitle: {
    fontSize: 13,
    color: '#cfe6f5',
    fontWeight: '300',
    letterSpacing: 0.5,
    opacity: 0.75,
    marginTop: 4,
    textAlign: 'center',
  },
  driftPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(10, 31, 68, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.35)',
    marginTop: 12,
  },
  driftPillText: {
    color: '#cfe6f5',
    fontSize: 12,
    fontWeight: '600',
  },
  moodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 18,
    backgroundColor: 'rgba(10, 31, 68, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.25)',
    marginTop: 8,
  },
  moodPillText: {
    color: '#8fe3f0',
    fontSize: 12,
    fontWeight: '500',
  },
  bottomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 22,
    zIndex: 20,
  },
  mainActionBtn: {
    flex: 1,
    maxWidth: 180,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 30,
    backgroundColor: 'rgba(10, 31, 68, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8fe3f0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 8,
  },
  mainActionBtnText: {
    fontFamily: 'serif',
    color: '#cfe6f5',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
