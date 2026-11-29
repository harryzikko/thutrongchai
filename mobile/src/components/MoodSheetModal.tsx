import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SoundService } from '../services/soundService';

export interface MoodOption {
  id: string;
  label: string;
  emoji: string;
  feedbackSentence: string;
}

export const MOOD_ITEMS: MoodOption[] = [
  { id: 'binh-yen', label: 'Bình yên', emoji: '🌊', feedbackSentence: 'Mong biển dịu êm giữ mãi an yên trong bạn.' },
  { id: 'co-don', label: 'Cô đơn', emoji: '🌌', feedbackSentence: 'Giữa biển người bao la, bạn không hề một mình.' },
  { id: 'met-moi', label: 'Mệt mỏi', emoji: '🌧️', feedbackSentence: 'Nghỉ ngơi một chút nhé, sóng vỗ sẽ xua tan âu lo.' },
  { id: 'hy-vong', label: 'Hy vọng', emoji: '🌅', feedbackSentence: 'Bình minh luôn đón chờ bạn ở chân trời xa.' },
  { id: 'biet-on', label: 'Biết ơn', emoji: '🌸', feedbackSentence: 'Trân quý những khoảnh khắc ấm áp đời thường.' },
  { id: 'lo-au', label: 'Lo âu', emoji: '🍂', feedbackSentence: 'Hít thật sâu, hãy để sóng cuốn muộn phiền đi.' },
];

interface MoodSheetModalProps {
  visible: boolean;
  selectedMood: string | null;
  onSelectMood: (mood: MoodOption) => void;
  onClose: () => void;
}

export const MoodSheetModal: React.FC<MoodSheetModalProps> = ({
  visible,
  selectedMood,
  onSelectMood,
  onClose,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheetContainer} onPress={(e) => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Text style={{ fontSize: 18 }}>🌿</Text>
              <Text style={styles.title}>Hôm nay bạn thế nào?</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={18} color="#8fe3f0" />
            </TouchableOpacity>
          </View>

          {/* 6 Moods Grid */}
          <View style={styles.grid}>
            {MOOD_ITEMS.map((item) => {
              const isSelected = selectedMood === item.label;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  style={[
                    styles.moodCard,
                    isSelected && styles.moodCardSelected,
                  ]}
                  onPress={() => {
                    SoundService.triggerGentleTap();
                    onSelectMood(item);
                  }}
                >
                  <Text style={styles.moodEmoji}>{item.emoji}</Text>
                  <Text
                    style={[
                      styles.moodLabel,
                      isSelected && styles.moodLabelSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Done Button */}
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={onClose}
            activeOpacity={0.85}
          >
            <Text style={styles.doneBtnText}>Xong</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 21, 43, 0.85)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 16,
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: 'rgba(14, 36, 63, 0.96)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.65)',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 20,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: '#cfe6f5',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(21, 46, 78, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  moodCard: {
    width: '31%',
    aspectRatio: 1.15,
    borderRadius: 18,
    backgroundColor: 'rgba(6, 20, 38, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  moodCardSelected: {
    backgroundColor: 'rgba(143, 227, 240, 0.22)',
    borderColor: '#8fe3f0',
    shadowColor: '#8fe3f0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 6,
    transform: [{ scale: 1.03 }],
  },
  moodEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  moodLabel: {
    color: 'rgba(207, 230, 245, 0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  moodLabelSelected: {
    color: '#8fe3f0',
    fontWeight: '700',
  },
  doneBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: 'rgba(10, 31, 68, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8fe3f0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  doneBtnText: {
    color: '#cfe6f5',
    fontSize: 15,
    fontWeight: '700',
  },
});
