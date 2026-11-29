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
import { Bottle } from '../types';
import { ApiService } from '../services/api';
import { SoundService } from '../services/soundService';

interface OpenBottleModalProps {
  visible: boolean;
  bottle: Bottle | null;
  onClose: () => void;
}

export const OpenBottleModal: React.FC<OpenBottleModalProps> = ({
  visible,
  bottle,
  onClose
}) => {
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [reactions, setReactions] = useState<{ [key: string]: boolean }>({});

  if (!visible || !bottle) return null;

  const toggleReaction = (type: string) => {
    SoundService.triggerGentleTap();
    setReactions((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    SoundService.triggerGentleTap();
    setIsReplying(true);
    try {
      await ApiService.replyBottle(bottle.id, replyText.trim());
      SoundService.triggerSuccessHaptic();
      setReplyText('');
      Alert.alert('Đã gửi hồi âm', 'Lời nhắn nhủ ấm áp của bạn đã được gửi theo hải lưu đến tác giả.');
    } catch {
      Alert.alert('Thông báo', 'Không thể gửi hồi âm lúc này.');
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.cardContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.tagRow}>
              <View style={styles.topicBadge}>
                <Ionicons name="pricetag-outline" size={12} color="#8fe3f0" />
                <Text style={styles.topicText}>{bottle.topic}</Text>
              </View>
              <View style={styles.moodBadge}>
                <Text style={styles.moodText}>{bottle.mood}</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#cfe6f5" />
            </Pressable>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Parchment Message Content */}
            <View style={styles.parchmentBox}>
              <Text style={styles.messageText}>{bottle.text}</Text>

              <View style={styles.authorRow}>
                <Text style={styles.authorText}>
                  — {bottle.nickname ? bottle.nickname : 'Một người xa lạ gửi từ biển đêm'}
                </Text>
                {bottle.distanceNauticalMiles ? (
                  <Text style={styles.distanceText}>
                    {bottle.distanceNauticalMiles} hải lý trước
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Reactions Bar */}
            <View style={styles.reactionsBar}>
              {[
                { key: 'heart', icon: 'heart', label: 'Ấm lòng' },
                { key: 'hug', icon: 'hand-left', label: 'Ôm bạn' },
                { key: 'listen', icon: 'ear', label: 'Lắng nghe' }
              ].map((r) => {
                const active = !!reactions[r.key];
                return (
                  <Pressable
                    key={r.key}
                    onPress={() => toggleReaction(r.key)}
                    style={[styles.reactBtn, active && styles.reactBtnActive]}
                  >
                    <Ionicons
                      name={r.icon as any}
                      size={14}
                      color={active ? '#f43f5e' : 'rgba(207, 230, 245, 0.7)'}
                    />
                    <Text style={[styles.reactLabel, active && styles.reactLabelActive]}>
                      {r.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Existing replies (if any) */}
            {bottle.replies && bottle.replies.length > 0 && (
              <View style={styles.repliesSection}>
                <Text style={styles.repliesTitle}>Hồi âm từ biển xa:</Text>
                {bottle.replies.map((reply) => (
                  <View key={reply.id} style={styles.replyCard}>
                    <Text style={styles.replyText}>{reply.text}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Reply Input Box */}
            <View style={styles.replyBox}>
              <TextInput
                style={styles.replyInput}
                placeholder="Viết một lời vỗ về gửi lại người viết..."
                placeholderTextColor="rgba(207, 230, 245, 0.45)"
                value={replyText}
                onChangeText={setReplyText}
                maxLength={300}
              />
              <Pressable
                style={styles.sendReplyBtn}
                disabled={isReplying || !replyText.trim()}
                onPress={handleSendReply}
              >
                {isReplying ? (
                  <ActivityIndicator size="small" color="#040d1a" />
                ) : (
                  <Ionicons name="arrow-up" size={16} color="#040d1a" />
                )}
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 8, 18, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cardContainer: {
    backgroundColor: '#0a1d35',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.35)',
    width: '100%',
    maxHeight: '85%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(43, 88, 140, 0.35)',
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
  },
  topicBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(143, 227, 240, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.35)',
  },
  topicText: {
    color: '#8fe3f0',
    fontSize: 11,
    fontWeight: '700',
  },
  moodBadge: {
    backgroundColor: '#0e243f',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  moodText: {
    color: '#cfe6f5',
    fontSize: 11,
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    padding: 18,
  },
  parchmentBox: {
    backgroundColor: '#0e243f',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.25)',
    marginBottom: 16,
  },
  messageText: {
    color: '#f0f9ff',
    fontSize: 14,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  authorRow: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(43, 88, 140, 0.3)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorText: {
    color: '#8fe3f0',
    fontSize: 11,
    fontWeight: '600',
  },
  distanceText: {
    color: 'rgba(207, 230, 245, 0.55)',
    fontSize: 10,
  },
  reactionsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  reactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#0e243f',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  reactBtnActive: {
    borderColor: '#f43f5e',
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
  },
  reactLabel: {
    color: 'rgba(207, 230, 245, 0.75)',
    fontSize: 11,
  },
  reactLabelActive: {
    color: '#f43f5e',
    fontWeight: '700',
  },
  repliesSection: {
    marginBottom: 14,
  },
  repliesTitle: {
    color: '#cfe6f5',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  replyCard: {
    backgroundColor: '#0c1f38',
    borderRadius: 12,
    padding: 10,
    marginBottom: 6,
    borderLeftWidth: 2,
    borderLeftColor: '#8fe3f0',
  },
  replyText: {
    color: 'rgba(207, 230, 245, 0.85)',
    fontSize: 12,
    lineHeight: 18,
  },
  replyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0e243f',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.5)',
    marginBottom: 10,
  },
  replyInput: {
    flex: 1,
    color: '#cfe6f5',
    fontSize: 12,
    paddingVertical: 6,
  },
  sendReplyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#8fe3f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
