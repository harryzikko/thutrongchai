import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../services/api';
import { SoundService } from '../services/soundService';
import { COLORS, TOPICS, MOODS, PRESET_DURATIONS } from '../constants/theme';
import { TopicType, MoodType } from '../types';

interface WriteBottleModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const WriteBottleModal: React.FC<WriteBottleModalProps> = ({
  visible,
  onClose,
  onSuccess
}) => {
  const [text, setText] = useState('');
  const [nickname, setNickname] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<TopicType>('Tình cảm');
  const [selectedMood, setSelectedMood] = useState<MoodType>('Bình yên');
  const [mode, setMode] = useState<'normal' | 'timed'>('normal');
  const [timedPreset, setTimedPreset] = useState<string>('100d');
  const [customHours, setCustomHours] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdRecoveryCode, setCreatedRecoveryCode] = useState<string | null>(null);

  const handleTopicSelect = (t: TopicType) => {
    SoundService.triggerGentleTap();
    setSelectedTopic(t);
  };

  const handleMoodSelect = (m: MoodType) => {
    SoundService.triggerGentleTap();
    setSelectedMood(m);
  };

  const handleSubmit = async () => {
    if (!text.trim()) {
      Alert.alert('Lời nhắn', 'Hãy viết một chút điều gì đang nằm trong lòng bạn...');
      return;
    }

    SoundService.triggerGentleTap();
    setIsSubmitting(true);

    try {
      let openAtIso: string | undefined = undefined;
      let durationDays: number | undefined = undefined;

      if (mode === 'timed') {
        const now = Date.now();
        if (customHours.trim()) {
          const hours = parseFloat(customHours);
          if (isNaN(hours) || hours <= 0) {
            Alert.alert('Lỗi', 'Số giờ tự nhập không hợp lệ');
            setIsSubmitting(false);
            return;
          }
          openAtIso = new Date(now + hours * 3600000).toISOString();
          durationDays = Number((hours / 24).toFixed(3));
        } else {
          const preset = PRESET_DURATIONS.find((p) => p.id === timedPreset) || PRESET_DURATIONS[6];
          openAtIso = new Date(now + preset.ms).toISOString();
          durationDays = preset.days;
        }
      }

      const res = await ApiService.createBottle({
        text: text.trim(),
        topic: selectedTopic,
        mood: selectedMood,
        mode,
        durationDays,
        openAt: openAtIso,
        nickname: nickname.trim() || undefined
      });

      SoundService.triggerSuccessHaptic();

      if (mode === 'timed' && res.bottle?.recoveryCode) {
        setCreatedRecoveryCode(res.bottle.recoveryCode);
        setText('');
        onSuccess();
        return;
      }

      setText('');
      setNickname('');
      onSuccess();
      onClose();
      Alert.alert('Đã thả chai', 'Lá thư của bạn đã theo dòng hải lưu hòa vào biển đêm bao la.');
    } catch (err: any) {
      Alert.alert('Không thể gửi', err.message || 'Lỗi gửi chai thư');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="boat-outline" size={20} color="#8fe3f0" />
              <Text style={styles.title}>Gửi Thư Vào Biển Đêm</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#cfe6f5" />
            </Pressable>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Topic Selector */}
            <Text style={styles.sectionLabel}>Chọn chủ đề tâm sự</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.topicsScroll}
            >
              {TOPICS.map((topic) => {
                const isSelected = selectedTopic === topic;
                return (
                  <Pressable
                    key={topic}
                    onPress={() => handleTopicSelect(topic)}
                    style={[styles.topicChip, isSelected && styles.topicChipActive]}
                  >
                    <Text style={[styles.topicText, isSelected && styles.topicTextActive]}>
                      {topic}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Mood Selector */}
            <Text style={styles.sectionLabel}>Tâm trạng của bạn</Text>
            <View style={styles.moodsGrid}>
              {MOODS.map((m) => {
                const isSelected = selectedMood === m.label;
                return (
                  <Pressable
                    key={m.label}
                    onPress={() => handleMoodSelect(m.label)}
                    style={[styles.moodChip, isSelected && styles.moodChipActive]}
                  >
                    <Ionicons name={m.icon as any} size={14} color={isSelected ? m.color : '#94a3b8'} />
                    <Text style={[styles.moodText, isSelected && { color: m.color, fontWeight: '700' }]}>
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Mode: Normal vs Timed */}
            <View style={styles.modeTabs}>
              <Pressable
                style={[styles.modeTab, mode === 'normal' && styles.modeTabActive]}
                onPress={() => setMode('normal')}
              >
                <Ionicons name="paper-plane-outline" size={15} color={mode === 'normal' ? '#8fe3f0' : '#94a3b8'} />
                <Text style={[styles.modeTabText, mode === 'normal' && styles.modeTabTextActive]}>
                  Thả ra biển
                </Text>
              </Pressable>
              <Pressable
                style={[styles.modeTab, mode === 'timed' && styles.modeTabActive]}
                onPress={() => setMode('timed')}
              >
                <Ionicons name="hourglass-outline" size={15} color={mode === 'timed' ? '#8fe3f0' : '#94a3b8'} />
                <Text style={[styles.modeTabText, mode === 'timed' && styles.modeTabTextActive]}>
                  Hẹn giờ mở lại
                </Text>
              </Pressable>
            </View>

            {/* Timed options */}
            {mode === 'timed' && (
              <View style={styles.timedCard}>
                <Text style={styles.timedTitle}>Thời gian chai tự trôi về bờ:</Text>
                <View style={styles.presetsGrid}>
                  {PRESET_DURATIONS.map((preset) => (
                    <Pressable
                      key={preset.id}
                      onPress={() => {
                        setCustomHours('');
                        setTimedPreset(preset.id);
                      }}
                      style={[
                        styles.presetChip,
                        !customHours && timedPreset === preset.id && styles.presetChipActive
                      ]}
                    >
                      <Text
                        style={[
                          styles.presetText,
                          !customHours && timedPreset === preset.id && styles.presetTextActive
                        ]}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* Custom hours input */}
                <View style={styles.customHoursRow}>
                  <Text style={styles.customHoursLabel}>Hoặc tự nhập số giờ:</Text>
                  <TextInput
                    style={styles.customHoursInput}
                    keyboardType="numeric"
                    placeholder="VD: 3, 12, 48..."
                    placeholderTextColor="rgba(207,230,245,0.4)"
                    value={customHours}
                    onChangeText={setCustomHours}
                  />
                  <Text style={styles.customHoursUnit}>giờ</Text>
                </View>
              </View>
            )}

            {/* Parchment Text Input Area */}
            <Text style={styles.sectionLabel}>Lá thư trong chai</Text>
            <View style={styles.parchmentContainer}>
              <TextInput
                style={styles.parchmentInput}
                multiline
                numberOfLines={6}
                maxLength={800}
                placeholder="Điều gì đang nằm trong lòng bạn? Hãy thả lỏng và viết ra thật tự nhiên..."
                placeholderTextColor="rgba(207, 230, 245, 0.45)"
                value={text}
                onChangeText={setText}
              />
              <View style={styles.charCounterRow}>
                <Text style={styles.anonymousBadge}>Bảo mật hoàn toàn</Text>
                <Text style={styles.charCounter}>{text.length} / 800</Text>
              </View>
            </View>

            {/* Nickname input */}
            <View style={styles.nicknameRow}>
              <Ionicons name="person-circle-outline" size={18} color="#8fe3f0" />
              <TextInput
                style={styles.nicknameInput}
                maxLength={20}
                placeholder="Biệt danh ký tên (tùy chọn, để trống = Ẩn danh)"
                placeholderTextColor="rgba(207, 230, 245, 0.45)"
                value={nickname}
                onChangeText={setNickname}
              />
            </View>

            {/* Submit Button */}
            <Pressable
              style={styles.submitBtn}
              disabled={isSubmitting}
              onPress={handleSubmit}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#040d1a" />
              ) : (
                <>
                  <Ionicons name="send" size={16} color="#040d1a" />
                  <Text style={styles.submitBtnText}>
                    {mode === 'timed' ? 'Niêm Phong Chai Hẹn Giờ' : 'Thả Xuống Biển Đêm'}
                  </Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        </View>

        {/* Recovery Code Dialog */}
        {createdRecoveryCode && (
          <View style={styles.recoveryOverlay}>
            <View style={styles.recoveryCard}>
              <Ionicons name="key" size={32} color="#f59e0b" />
              <Text style={styles.recoveryTitle}>Đã niêm phong chai hẹn giờ!</Text>
              <Text style={styles.recoveryDesc}>
                Lưu lại mã khôi phục 8 ký tự này để mở lại trên thiết bị khác:
              </Text>
              <View style={styles.codeBox}>
                <Text style={styles.codeText}>{createdRecoveryCode}</Text>
              </View>
              <Pressable
                style={styles.recoveryCloseBtn}
                onPress={() => {
                  setCreatedRecoveryCode(null);
                  onClose();
                }}
              >
                <Text style={styles.recoveryCloseText}>Tôi đã ghi lại mã này</Text>
              </Pressable>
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
    maxHeight: '90%',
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
    paddingTop: 14,
  },
  sectionLabel: {
    color: '#cfe6f5',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 6,
  },
  topicsScroll: {
    gap: 8,
    paddingBottom: 8,
  },
  topicChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#0e243f',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.5)',
  },
  topicChipActive: {
    backgroundColor: 'rgba(143, 227, 240, 0.2)',
    borderColor: '#8fe3f0',
  },
  topicText: {
    color: 'rgba(207, 230, 245, 0.75)',
    fontSize: 12,
  },
  topicTextActive: {
    color: '#8fe3f0',
    fontWeight: '700',
  },
  moodsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#0e243f',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  moodChipActive: {
    borderColor: '#8fe3f0',
    backgroundColor: 'rgba(143, 227, 240, 0.15)',
  },
  moodText: {
    color: 'rgba(207, 230, 245, 0.75)',
    fontSize: 11,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#08172c',
    borderRadius: 14,
    padding: 4,
    marginVertical: 10,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  modeTabActive: {
    backgroundColor: '#152e4e',
  },
  modeTabText: {
    color: 'rgba(207, 230, 245, 0.65)',
    fontSize: 12,
  },
  modeTabTextActive: {
    color: '#8fe3f0',
    fontWeight: '700',
  },
  timedCard: {
    backgroundColor: '#0e243f',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.25)',
    marginBottom: 12,
  },
  timedTitle: {
    color: '#cfe6f5',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#152e4e',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  presetChipActive: {
    borderColor: '#8fe3f0',
    backgroundColor: 'rgba(143, 227, 240, 0.25)',
  },
  presetText: {
    color: 'rgba(207, 230, 245, 0.7)',
    fontSize: 11,
  },
  presetTextActive: {
    color: '#8fe3f0',
    fontWeight: '700',
  },
  customHoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  customHoursLabel: {
    color: 'rgba(207, 230, 245, 0.7)',
    fontSize: 11,
  },
  customHoursInput: {
    backgroundColor: '#08172c',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    color: '#8fe3f0',
    fontSize: 12,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.3)',
    width: 90,
  },
  customHoursUnit: {
    color: 'rgba(207, 230, 245, 0.7)',
    fontSize: 11,
  },
  parchmentContainer: {
    backgroundColor: '#0e243f',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.5)',
    padding: 14,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  parchmentInput: {
    color: '#f0f9ff',
    fontSize: 13,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  charCounterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(43, 88, 140, 0.3)',
  },
  anonymousBadge: {
    color: 'rgba(143, 227, 240, 0.7)',
    fontSize: 11,
  },
  charCounter: {
    color: 'rgba(207, 230, 245, 0.6)',
    fontSize: 11,
  },
  nicknameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0e243f',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
    marginVertical: 12,
  },
  nicknameInput: {
    flex: 1,
    color: '#cfe6f5',
    fontSize: 12,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#8fe3f0',
    borderRadius: 16,
    paddingVertical: 14,
    marginBottom: 30,
  },
  submitBtnText: {
    color: '#040d1a',
    fontSize: 14,
    fontWeight: '700',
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
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#f59e0b',
    alignItems: 'center',
    width: '100%',
  },
  recoveryTitle: {
    color: '#fbbf24',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 6,
  },
  recoveryDesc: {
    color: 'rgba(207, 230, 245, 0.75)',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 14,
  },
  codeBox: {
    backgroundColor: '#040d1a',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    marginBottom: 16,
  },
  codeText: {
    color: '#8fe3f0',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 3,
    fontFamily: 'monospace',
  },
  recoveryCloseBtn: {
    backgroundColor: '#f59e0b',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
  },
  recoveryCloseText: {
    color: '#040d1a',
    fontSize: 13,
    fontWeight: '700',
  },
});
