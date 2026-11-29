import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MonetizationService } from '../services/monetizationService';
import { SoundService } from '../services/soundService';
import { COLORS, MONETIZATION_ITEMS } from '../constants/theme';
import { UserQuota } from '../types';

interface LighthouseStoreModalProps {
  visible: boolean;
  onClose: () => void;
  onQuotaUpdated?: () => void;
}

export const LighthouseStoreModal: React.FC<LighthouseStoreModalProps> = ({
  visible,
  onClose,
  onQuotaUpdated
}) => {
  const [quota, setQuota] = useState<UserQuota | null>(null);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);

  const loadQuota = async () => {
    const q = await MonetizationService.getQuota();
    setQuota(q);
  };

  useEffect(() => {
    if (visible) {
      loadQuota();
    }
  }, [visible]);

  const handleWatchAd = async () => {
    SoundService.triggerGentleTap();
    setIsWatchingAd(true);
    try {
      const res = await MonetizationService.watchRewardedAdForQuota();
      SoundService.triggerSuccessHaptic();
      await loadQuota();
      if (onQuotaUpdated) onQuotaUpdated();
      Alert.alert('Thành công', `Cảm ơn bạn! Ngọn hải đăng vừa tặng bạn thêm 3 lượt vớt chai. Hiện có: ${res.newRemaining} lượt.`);
    } catch {
      Alert.alert('Thông báo', 'Quảng cáo chưa sẵn sàng, hãy thử lại sau ít phút.');
    } finally {
      setIsWatchingAd(false);
    }
  };

  const handlePurchaseVIP = async () => {
    SoundService.triggerGentleTap();
    setIsPurchasing(true);
    try {
      // In production, triggers StoreKit / Google Play Billing sheet
      await new Promise((resolve) => setTimeout(resolve, 800));
      await MonetizationService.purchaseLighthouseKeeperSubscription();
      SoundService.triggerSuccessHaptic();
      await loadQuota();
      if (onQuotaUpdated) onQuotaUpdated();
      Alert.alert(
        'Chúc mừng Người Giữ Hải Đăng!',
        'Bạn đã kích hoạt thành công gói hội viên. Bạn có thể vớt chai và lưu giữ ký ức không giới hạn.'
      );
    } catch {
      Alert.alert('Lỗi', 'Giao dịch chưa hoàn tất.');
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.beaconIconBox}>
                <Ionicons name="sparkles" size={18} color="#f59e0b" />
              </View>
              <View>
                <Text style={styles.title}>Ngọn Hải Đăng Đêm</Text>
                <Text style={styles.subtitle}>Ủng hộ dự án & Tiếp thêm nguồn sáng</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#cfe6f5" />
            </Pressable>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Daily Quota Card */}
            <View style={styles.quotaCard}>
              <View style={styles.quotaHeader}>
                <Text style={styles.quotaLabel}>Hạn mức vớt chai hôm nay</Text>
                <Text style={styles.quotaValue}>
                  {quota?.isLighthouseKeeper
                    ? 'Không giới hạn (VIP)'
                    : `${quota?.freeFishesRemaining || 0} / 5 lượt`}
                </Text>
              </View>
              <Text style={styles.quotaDesc}>
                {quota?.isLighthouseKeeper
                  ? 'Bạn đang là Người Giữ Hải Đăng với quyền vớt thư vô tận.'
                  : 'Mỗi ngày bạn có 5 lượt vớt miễn phí. Xem một đoạn giới thiệu ngắn để nhận thêm 3 lượt.'}
              </Text>

              {!quota?.isLighthouseKeeper && (
                <Pressable
                  style={styles.adWatchBtn}
                  disabled={isWatchingAd}
                  onPress={handleWatchAd}
                >
                  {isWatchingAd ? (
                    <ActivityIndicator size="small" color="#8fe3f0" />
                  ) : (
                    <>
                      <Ionicons name="play-circle-outline" size={20} color="#8fe3f0" />
                      <Text style={styles.adWatchText}>Xem thông điệp ngắn (+3 lượt vớt)</Text>
                    </>
                  )}
                </Pressable>
              )}
            </View>

            {/* In-App Purchases Section */}
            <Text style={styles.sectionHeading}>Gói Hội Viên & Vật Phẩm Đại Dương</Text>

            {MONETIZATION_ITEMS.map((item) => {
              const isSub = item.type === 'subscription';
              return (
                <View
                  key={item.id}
                  style={[styles.itemCard, isSub && styles.itemCardVip]}
                >
                  {item.badge && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.badge}</Text>
                    </View>
                  )}
                  <View style={styles.itemHeader}>
                    <Text style={[styles.itemTitle, isSub && styles.itemTitleGold]}>
                      {item.title}
                    </Text>
                    <Text style={styles.itemPrice}>{item.price}</Text>
                  </View>
                  <Text style={styles.itemSubtitle}>{item.subtitle}</Text>

                  {item.perks && (
                    <View style={styles.perksList}>
                      {item.perks.map((p, idx) => (
                        <View key={idx} style={styles.perkRow}>
                          <Ionicons name="checkmark-circle" size={14} color="#8fe3f0" />
                          <Text style={styles.perkText}>{p}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <Pressable
                    style={[styles.buyBtn, isSub ? styles.buyBtnVip : styles.buyBtnNormal]}
                    disabled={isPurchasing || (isSub && quota?.isLighthouseKeeper)}
                    onPress={handlePurchaseVIP}
                  >
                    {isPurchasing ? (
                      <ActivityIndicator size="small" color="#040d1a" />
                    ) : (
                      <Text
                        style={[
                          styles.buyBtnText,
                          isSub ? styles.buyBtnTextVip : styles.buyBtnTextNormal
                        ]}
                      >
                        {isSub && quota?.isLighthouseKeeper
                          ? 'Đã kích hoạt'
                          : `Đăng ký (${item.price})`}
                      </Text>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 8, 18, 0.75)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#0a1d35',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.3)',
    maxHeight: '85%',
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(43, 88, 140, 0.35)',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  beaconIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#cfe6f5',
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(207, 230, 245, 0.65)',
    fontSize: 11,
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  quotaCard: {
    backgroundColor: '#0e243f',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.25)',
    marginBottom: 20,
  },
  quotaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  quotaLabel: {
    color: '#cfe6f5',
    fontSize: 13,
    fontWeight: '600',
  },
  quotaValue: {
    color: '#8fe3f0',
    fontSize: 13,
    fontWeight: '700',
  },
  quotaDesc: {
    color: 'rgba(207, 230, 245, 0.65)',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  adWatchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(143, 227, 240, 0.12)',
    borderWidth: 1,
    borderColor: '#8fe3f0',
    borderRadius: 12,
    paddingVertical: 10,
  },
  adWatchText: {
    color: '#8fe3f0',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionHeading: {
    color: '#cfe6f5',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
  },
  itemCard: {
    backgroundColor: '#0e243f',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
    marginBottom: 14,
    position: 'relative',
  },
  itemCardVip: {
    borderColor: 'rgba(245, 158, 11, 0.5)',
    backgroundColor: '#102644',
  },
  badge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: '#f59e0b',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeText: {
    color: '#040d1a',
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    color: '#cfe6f5',
    fontSize: 14,
    fontWeight: '700',
  },
  itemTitleGold: {
    color: '#fbbf24',
  },
  itemPrice: {
    color: '#8fe3f0',
    fontSize: 13,
    fontWeight: '700',
  },
  itemSubtitle: {
    color: 'rgba(207, 230, 245, 0.7)',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 15,
  },
  perksList: {
    marginTop: 10,
    gap: 6,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  perkText: {
    color: 'rgba(207, 230, 245, 0.85)',
    fontSize: 11,
  },
  buyBtn: {
    marginTop: 14,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  buyBtnVip: {
    backgroundColor: '#f59e0b',
  },
  buyBtnNormal: {
    backgroundColor: 'rgba(143, 227, 240, 0.15)',
    borderWidth: 1,
    borderColor: '#8fe3f0',
  },
  buyBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  buyBtnTextVip: {
    color: '#040d1a',
  },
  buyBtnTextNormal: {
    color: '#8fe3f0',
  },
});
