import React, { useState, useEffect, useRef, Component, ErrorInfo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  Pressable,
  Animated,
  Dimensions,
  Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { OceanBackground } from './src/components/OceanBackground';
import { NetFishingOverlay } from './src/components/NetFishingOverlay';
import { WriteBottleModal } from './src/components/WriteBottleModal';
import { OpenBottleModal } from './src/components/OpenBottleModal';
import { TimedBottlesModal } from './src/components/TimedBottlesModal';
import { GlobalChatModal } from './src/components/GlobalChatModal';
import { JournalModal } from './src/components/JournalModal';
import { LighthouseStoreModal } from './src/components/LighthouseStoreModal';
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
        <View style={{ flex: 1, backgroundColor: '#040d1a', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: '#8fe3f0', fontSize: 18, fontWeight: '700', marginBottom: 12 }}>Đại dương đang tĩnh lặng...</Text>
          <Text style={{ color: 'rgba(207, 230, 245, 0.7)', fontSize: 13, textAlign: 'center', marginBottom: 24 }}>
            Đã có một sự cố nhỏ ngoài khơi xa. Hãy bấm nút bên dưới để khôi phục lại dòng hải lưu.
          </Text>
          <Pressable
            onPress={() => this.setState({ hasError: false, error: null })}
            style={{ backgroundColor: '#8fe3f0', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 }}
          >
            <Text style={{ color: '#040d1a', fontWeight: '700' }}>Tải lại</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

function InnerOceanApp() {
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font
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

  // Quota state
  const [quota, setQuota] = useState<UserQuota | null>(null);

  // Floating Bottle Bobbing Animation
  const bobAnim = useRef(new Animated.Value(0)).current;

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

    // Infinite gentle oceanic bobbing
    Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: true
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: 2400,
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  const handleTriggerFish = async () => {
    SoundService.triggerGentleTap();

    // Check Monetization Quota
    const check = await MonetizationService.canFish();
    if (!check.allowed) {
      // Out of daily quota -> Prompt Lighthouse Store (Watch Ad or VIP)
      Alert.alert(
        'Hết lượt vớt hôm nay',
        'Mặt biển đã tĩnh lặng. Bạn có thể xem 1 thông điệp ngắn từ ngọn hải đăng để nhận thêm 3 lượt hoặc đăng ký Người Giữ Hải Đăng.',
        [
          { text: 'Để sau', style: 'cancel' },
          { text: 'Mở Hải Đăng', onPress: () => setIsStoreOpen(true) }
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
        Alert.alert('Mặt biển tĩnh lặng', res.message || 'Chưa tìm thấy lá thư nào ngoài khơi xa lúc này. Hãy quay lại sau nhé.');
      }
    } catch (err: any) {
      Alert.alert('Lỗi', err.message || 'Không thể vớt chai');
    }
  };

  const bottleTranslateY = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -14]
  });

  const bottleRotate = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-3deg', '4deg']
  });

  if (!isReady) {
    return <View style={{ flex: 1, backgroundColor: '#040d1a' }} />;
  }

  return (
    <OceanBackground>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        {/* Top App Bar */}
        <View style={styles.topBar}>
          <View style={styles.brandContainer}>
            <View style={styles.beaconDot} />
            <Text style={styles.brandTitle}>Thư Trong Chai</Text>
          </View>

          {/* Quota & Store Button */}
          <Pressable
            style={styles.quotaPill}
            onPress={() => {
              SoundService.triggerGentleTap();
              setIsStoreOpen(true);
            }}
          >
            <Ionicons
              name={quota?.isLighthouseKeeper ? 'sparkles' : 'hourglass-outline'}
              size={13}
              color={quota?.isLighthouseKeeper ? '#fbbf24' : '#8fe3f0'}
            />
            <Text style={[styles.quotaPillText, quota?.isLighthouseKeeper && { color: '#fbbf24' }]}>
              {quota?.isLighthouseKeeper ? 'Vô tận' : `${quota?.freeFishesRemaining || 0} lượt`}
            </Text>
          </Pressable>
        </View>

        {/* Sea Announcement Banner (active only) */}
        <SeaAnnouncementBanner />

        {/* Center Oceanic View with Floating Luminescent Bottle */}
        <View style={styles.oceanCenter}>
          <Animated.View
            style={[
              styles.floatingBottleContainer,
              {
                transform: [
                  { translateY: bottleTranslateY },
                  { rotate: bottleRotate }
                ]
              }
            ]}
          >
            <View style={styles.bottleAura} />
            <View style={styles.bottleCore}>
              <Ionicons
                name="wine-outline"
                size={84}
                color="#8fe3f0"
                style={styles.bottleIcon}
              />
              <View style={styles.waxSealDot} />
            </View>
          </Animated.View>

          <Text style={styles.centerGreeting}>Gửi gắm nỗi lòng vào đại dương</Text>
          <Text style={styles.centerSub}>Mỗi lá thư là một mảnh hồn người lạ ngoài khơi xa</Text>

          {/* Main Action Buttons */}
          <View style={styles.mainActionsRow}>
            {/* Vớt Chai */}
            <Pressable style={styles.fishBtn} onPress={handleTriggerFish}>
              <Ionicons name="git-pull-request-outline" size={18} color="#040d1a" />
              <Text style={styles.fishBtnText}>Vớt Chai</Text>
            </Pressable>

            {/* Thả Thư */}
            <Pressable
              style={styles.writeBtn}
              onPress={() => {
                SoundService.triggerGentleTap();
                setIsWriteOpen(true);
              }}
            >
              <Ionicons name="pencil" size={16} color="#8fe3f0" />
              <Text style={styles.writeBtnText}>Thả Thư</Text>
            </Pressable>
          </View>
        </View>

        {/* Bottom Floating Navigation Dock */}
        <View style={styles.bottomDock}>
          <Pressable
            style={styles.dockItem}
            onPress={() => {
              SoundService.triggerGentleTap();
              setIsTimedOpen(true);
            }}
          >
            <Ionicons name="hourglass-outline" size={20} color="#cfe6f5" />
            <Text style={styles.dockLabel}>Hẹn giờ</Text>
          </Pressable>

          <Pressable
            style={styles.dockItem}
            onPress={() => {
              SoundService.triggerGentleTap();
              setIsChatOpen(true);
            }}
          >
            <Ionicons name="chatbubbles-outline" size={20} color="#cfe6f5" />
            <Text style={styles.dockLabel}>Biển đêm</Text>
          </Pressable>

          <Pressable
            style={styles.dockItem}
            onPress={() => {
              SoundService.triggerGentleTap();
              setIsJournalOpen(true);
            }}
          >
            <Ionicons name="book-outline" size={20} color="#cfe6f5" />
            <Text style={styles.dockLabel}>Nhật ký</Text>
          </Pressable>

          <Pressable
            style={styles.dockItem}
            onPress={() => {
              SoundService.triggerGentleTap();
              setIsStoreOpen(true);
            }}
          >
            <Ionicons name="sparkles-outline" size={20} color="#f59e0b" />
            <Text style={[styles.dockLabel, { color: '#f59e0b' }]}>Hải đăng</Text>
          </Pressable>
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
        onSuccess={refreshQuota}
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
      </OceanBackground>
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
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  beaconDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8fe3f0',
    shadowColor: '#8fe3f0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  brandTitle: {
    color: '#cfe6f5',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  quotaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(14, 36, 63, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.35)',
  },
  quotaPillText: {
    color: '#8fe3f0',
    fontSize: 11,
    fontWeight: '700',
  },
  oceanCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  floatingBottleContainer: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  bottleAura: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(143, 227, 240, 0.12)',
  },
  bottleCore: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottleIcon: {
    shadowColor: '#8fe3f0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  waxSealDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#e11d48',
    bottom: 24,
  },
  centerGreeting: {
    color: '#f0f9ff',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  centerSub: {
    color: 'rgba(207, 230, 245, 0.65)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  mainActionsRow: {
    flexDirection: 'row',
    gap: 14,
    width: '100%',
    maxWidth: 320,
  },
  fishBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#8fe3f0',
    borderRadius: 24,
    paddingVertical: 14,
    shadowColor: '#8fe3f0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
  },
  fishBtnText: {
    color: '#040d1a',
    fontSize: 14,
    fontWeight: '700',
  },
  writeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0e243f',
    borderRadius: 24,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.4)',
  },
  writeBtnText: {
    color: '#8fe3f0',
    fontSize: 14,
    fontWeight: '700',
  },
  bottomDock: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 29, 53, 0.95)',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  dockItem: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
  },
  dockLabel: {
    color: 'rgba(207, 230, 245, 0.7)',
    fontSize: 10,
  },
});
