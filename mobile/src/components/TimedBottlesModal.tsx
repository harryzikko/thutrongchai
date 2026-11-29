import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { Bottle } from '../types';
import { ApiService } from '../services/api';
import { SoundService } from '../services/soundService';

interface TimedBottlesModalProps {
  visible: boolean;
  onClose: () => void;
}

export const TimedBottlesModal: React.FC<TimedBottlesModalProps> = ({ visible, onClose }) => {
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [selectedBottle, setSelectedBottle] = useState<Bottle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [isOpening, setIsOpening] = useState(false);

  // Restore Code State
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [restoreInputCode, setRestoreInputCode] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  const fetchBottles = async () => {
    setIsLoading(true);
    try {
      const res = await ApiService.getTimedBottles();
      setBottles(res.bottles);
      if (res.bottles.length > 0) {
        setSelectedBottle(res.bottles[0]);
      }
    } catch {
      // Ignored
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchBottles();
    }
  }, [visible]);

  const activeBottle = selectedBottle || (bottles.length > 0 ? bottles[0] : null);

  const calculateTimeStats = (b: Bottle) => {
    const created = new Date(b.createdAt).getTime();
    const open = new Date(b.openAt || '').getTime();
    const now = Date.now();

    const diffMs = Math.max(0, open - now);
    const totalMs = Math.max(1000, open - created);
    const passedMs = Math.max(0, Math.min(totalMs, now - created));
    const isDue = now >= open;

    const remainingDays = Math.max(0, Math.ceil(diffMs / 86400000));
    const remainingHours = Math.floor(diffMs / 3600000);
    const remainingMinutes = Math.floor((diffMs % 3600000) / 60000);

    let remainingLabel = '';
    if (isDue) {
      remainingLabel = 'Đã đến ngày mở!';
    } else if (remainingDays > 1) {
      remainingLabel = `Còn ${remainingDays} ngày`;
    } else if (remainingHours > 0) {
      remainingLabel = `Còn ${remainingHours} giờ ${remainingMinutes > 0 ? remainingMinutes + 'p' : ''}`;
    } else {
      remainingLabel = `Còn ${Math.max(1, remainingMinutes)} phút`;
    }

    const progressRatio = Math.min(1, Math.max(0, passedMs / totalMs));

    return { isDue, remainingLabel, progressRatio };
  };

  const handleOpenBottle = async () => {
    if (!activeBottle) return;
    SoundService.triggerGentleTap();
    setIsOpening(true);
    try {
      await ApiService.openTimedBottle(activeBottle.id, reflectionText.trim());
      SoundService.triggerSuccessHaptic();
      setReflectionText('');
      await fetchBottles();
      Alert.alert('Đã mở lá thư', activeBottle.text);
    } catch (err: any) {
      Alert.alert('Chưa thể mở', err.message || 'Chưa đến lúc mở chai này');
    } finally {
      setIsOpening(false);
    }
  };

  const handleRestoreSubmit = async () => {
    if (!restoreInputCode.trim()) return;
    setIsRestoring(true);
    try {
      await ApiService.restoreTimedBottle(restoreInputCode.trim());
      SoundService.triggerSuccessHaptic();
      setRestoreInputCode('');
      setIsRestoreOpen(false);
      await fetchBottles();
      Alert.alert('Thành công', 'Đã khôi phục chai hẹn giờ vào tài khoản thiết bị này.');
    } catch (err: any) {
      Alert.alert('Lỗi khôi phục', err.message || 'Mã không tồn tại');
    } finally {
      setIsRestoring(false);
    }
  };

  const radius = 65;
  const circumference = 2 * Math.PI * radius;
  const stats = activeBottle ? calculateTimeStats(activeBottle) : { isDue: false, remainingLabel: '', progressRatio: 0 };
  const strokeDashoffset = circumference - stats.progressRatio * circumference;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="hourglass" size={18} color="#8fe3f0" />
              <Text style={styles.title}>Chai Hẹn Giờ Tương Lai</Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable onPress={() => setIsRestoreOpen(true)} style={styles.restoreHeaderBtn}>
                <Ionicons name="key-outline" size={16} color="#8fe3f0" />
              </Pressable>
              <Pressable onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color="#cfe6f5" />
              </Pressable>
            </View>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {isLoading ? (
              <ActivityIndicator size="large" color="#8fe3f0" style={{ marginVertical: 40 }} />
            ) : bottles.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="hourglass-outline" size={48} color="#8fe3f0" />
                <Text style={styles.emptyTitle}>Chưa có chai hẹn giờ nào</Text>
                <Text style={styles.emptyDesc}>
                  Bạn có thể gửi một lá thư bí mật cho chính mình ở tương lai sau vài giờ, 30 ngày hay 1 năm.
                </Text>
              </View>
            ) : (
              <>
                {/* SVG Countdown Dial */}
                <View style={styles.dialContainer}>
                  <Svg width={160} height={160}>
                    <Circle
                      cx="80"
                      cy="80"
                      r={radius}
                      stroke="rgba(143, 227, 240, 0.15)"
                      strokeWidth="8"
                      fill="none"
                    />
                    <Circle
                      cx="80"
                      cy="80"
                      r={radius}
                      stroke="#8fe3f0"
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="none"
                      rotation="-90"
                      origin="80, 80"
                    />
                  </Svg>
                  <View style={styles.dialCenter}>
                    <Ionicons name="water-outline" size={24} color="#8fe3f0" />
                    <Text style={styles.dialTopic}>{activeBottle?.topic}</Text>
                  </View>
                </View>

                {/* Status Countdown Headline */}
                <View style={styles.countdownBox}>
                  <Text style={styles.countdownTitle}>{stats.remainingLabel}</Text>
                  <Text style={styles.countdownSub}>
                    {activeBottle?.openAt
                      ? `Hẹn mở lúc: ${new Date(activeBottle.openAt).toLocaleString('vi-VN')}`
                      : 'Hải trình đang trôi dạt'}
                  </Text>
                </View>

                {/* Due Date Opening Box */}
                {stats.isDue && !activeBottle?.isOpened && (
                  <View style={styles.openBox}>
                    <Text style={styles.openBoxTitle}>Chai thư đã đến lúc trở về!</Text>
                    <Text style={styles.openBoxDesc}>
                      Bạn của ngày đó, hôm nay bạn muốn nói gì với họ?
                    </Text>
                    <TextInput
                      style={styles.reflectionInput}
                      placeholder="Viết lời nhắn nhủ cho chính mình ngày trước..."
                      placeholderTextColor="rgba(207, 230, 245, 0.45)"
                      value={reflectionText}
                      onChangeText={setReflectionText}
                    />
                    <Pressable
                      style={styles.openBtn}
                      disabled={isOpening}
                      onPress={handleOpenBottle}
                    >
                      {isOpening ? (
                        <ActivityIndicator size="small" color="#040d1a" />
                      ) : (
                        <Text style={styles.openBtnText}>Mở Lại Ký Ức</Text>
                      )}
                    </Pressable>
                  </View>
                )}

                {/* Bottle List */}
                <Text style={styles.listHeading}>Danh sách chai của bạn ({bottles.length})</Text>
                {bottles.map((b) => {
                  const bStats = calculateTimeStats(b);
                  const isSelected = activeBottle?.id === b.id;
                  return (
                    <Pressable
                      key={b.id}
                      onPress={() => setSelectedBottle(b)}
                      style={[styles.bottleItem, isSelected && styles.bottleItemActive]}
                    >
                      <Ionicons
                        name={b.isOpened ? 'mail-open-outline' : 'hourglass-outline'}
                        size={18}
                        color={isSelected ? '#8fe3f0' : '#cfe6f5'}
                      />
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.bottleTopicText}>{b.topic}</Text>
                        <Text style={styles.bottleStatusText}>
                          {b.isOpened ? 'Đã mở xem' : bStats.remainingLabel}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color="rgba(207,230,245,0.4)" />
                    </Pressable>
                  );
                })}
              </>
            )}
          </ScrollView>
        </View>

        {/* Restore Code Sheet */}
        {isRestoreOpen && (
          <View style={styles.recoveryOverlay}>
            <View style={styles.recoveryCard}>
              <Text style={styles.recoveryTitle}>Khôi phục chai hẹn giờ</Text>
              <Text style={styles.recoveryDesc}>Nhập mã 8 ký tự được cấp khi bạn niêm phong chai:</Text>
              <TextInput
                style={styles.codeInput}
                placeholder="VD: 3ABC-8XYZ"
                placeholderTextColor="rgba(207,230,245,0.4)"
                autoCapitalize="characters"
                value={restoreInputCode}
                onChangeText={setRestoreInputCode}
              />
              <View style={styles.recoveryBtnRow}>
                <Pressable style={styles.cancelBtn} onPress={() => setIsRestoreOpen(false)}>
                  <Text style={styles.cancelBtnText}>Hủy</Text>
                </Pressable>
                <Pressable style={styles.confirmBtn} disabled={isRestoring} onPress={handleRestoreSubmit}>
                  {isRestoring ? (
                    <ActivityIndicator size="small" color="#040d1a" />
                  ) : (
                    <Text style={styles.confirmBtnText}>Khôi phục</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        )}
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
    paddingBottom: 25,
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
    gap: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  restoreHeaderBtn: {
    padding: 6,
    backgroundColor: 'rgba(143, 227, 240, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.3)',
  },
  title: {
    color: '#cfe6f5',
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: '#cfe6f5',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 14,
  },
  emptyDesc: {
    color: 'rgba(207, 230, 245, 0.65)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  dialContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  dialCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  dialTopic: {
    color: '#8fe3f0',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  countdownBox: {
    alignItems: 'center',
    marginBottom: 16,
  },
  countdownTitle: {
    color: '#cfe6f5',
    fontSize: 15,
    fontWeight: '700',
  },
  countdownSub: {
    color: 'rgba(207, 230, 245, 0.6)',
    fontSize: 11,
    marginTop: 4,
  },
  openBox: {
    backgroundColor: 'rgba(143, 227, 240, 0.12)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#8fe3f0',
    padding: 14,
    marginBottom: 16,
  },
  openBoxTitle: {
    color: '#8fe3f0',
    fontSize: 13,
    fontWeight: '700',
  },
  openBoxDesc: {
    color: 'rgba(207, 230, 245, 0.8)',
    fontSize: 11,
    marginVertical: 6,
  },
  reflectionInput: {
    backgroundColor: '#08172c',
    borderRadius: 10,
    padding: 10,
    color: '#cfe6f5',
    fontSize: 12,
    marginBottom: 10,
  },
  openBtn: {
    backgroundColor: '#8fe3f0',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  openBtnText: {
    color: '#040d1a',
    fontSize: 12,
    fontWeight: '700',
  },
  listHeading: {
    color: '#cfe6f5',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  bottleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0e243f',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  bottleItemActive: {
    borderColor: '#8fe3f0',
    backgroundColor: '#122c4c',
  },
  bottleTopicText: {
    color: '#cfe6f5',
    fontSize: 12,
    fontWeight: '600',
  },
  bottleStatusText: {
    color: 'rgba(207, 230, 245, 0.6)',
    fontSize: 11,
  },
  recoveryOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(2, 8, 18, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  recoveryCard: {
    backgroundColor: '#0a1d35',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#8fe3f0',
    width: '100%',
  },
  recoveryTitle: {
    color: '#8fe3f0',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  recoveryDesc: {
    color: 'rgba(207, 230, 245, 0.75)',
    fontSize: 11,
    marginBottom: 12,
  },
  codeInput: {
    backgroundColor: '#040d1a',
    borderRadius: 10,
    padding: 10,
    color: '#8fe3f0',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.4)',
    marginBottom: 14,
  },
  recoveryBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#0e243f',
  },
  cancelBtnText: {
    color: 'rgba(207, 230, 245, 0.7)',
    fontSize: 12,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#8fe3f0',
  },
  confirmBtnText: {
    color: '#040d1a',
    fontSize: 12,
    fontWeight: '700',
  },
});
