import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  FlatList,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlobalChatMessage } from '../types';
import { ApiService } from '../services/api';
import { SoundService } from '../services/soundService';

interface GlobalChatModalProps {
  visible: boolean;
  onClose: () => void;
}

export const GlobalChatModal: React.FC<GlobalChatModalProps> = ({ visible, onClose }) => {
  const [messages, setMessages] = useState<GlobalChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchMessages = async () => {
    setIsLoading(true);
    try {
      const res = await ApiService.getGlobalChat();
      setMessages(res.messages.slice(-50)); // Last 50 messages
    } catch {
      // Ignored
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 8000);
      return () => clearInterval(interval);
    }
  }, [visible]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    SoundService.triggerGentleTap();
    setIsSending(true);
    try {
      const res = await ApiService.sendGlobalChat(inputText.trim());
      SoundService.triggerSuccessHaptic();
      setInputText('');
      setMessages((prev) => [...prev, res.message]);
    } catch (err: any) {
      Alert.alert('Không thể gửi', err.message || 'Lỗi gửi tin nhắn');
    } finally {
      setIsSending(false);
    }
  };

  const renderMessageItem = ({ item }: { item: GlobalChatMessage }) => {
    return (
      <View style={styles.messageBubble}>
        <View style={styles.messageHeader}>
          <Text style={styles.authorName}>
            {item.nickname ? item.nickname : 'Lữ khách ven biển'}
          </Text>
          <Text style={styles.timeText}>
            {new Date(item.createdAt).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View>
        <Text style={styles.messageContent}>{item.text}</Text>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="chatbubbles-outline" size={18} color="#8fe3f0" />
              <View>
                <Text style={styles.title}>Phòng Trò Chuyện Biển Đêm</Text>
                <Text style={styles.subtitle}>Không gian tâm sự ẩn danh toàn cầu</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#cfe6f5" />
            </Pressable>
          </View>

          {/* Messages FlatList */}
          {isLoading && messages.length === 0 ? (
            <ActivityIndicator size="large" color="#8fe3f0" style={{ marginVertical: 40 }} />
          ) : (
            <FlatList
              data={messages}
              renderItem={renderMessageItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              inverted={false}
              showsVerticalScrollIndicator={false}
            />
          )}

          {/* Input Row */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Gửi một lời chào ấm áp ra biển khơi..."
              placeholderTextColor="rgba(207, 230, 245, 0.45)"
              value={inputText}
              onChangeText={setInputText}
              maxLength={200}
            />
            <Pressable
              style={styles.sendBtn}
              disabled={isSending || !inputText.trim()}
              onPress={handleSend}
            >
              {isSending ? (
                <ActivityIndicator size="small" color="#040d1a" />
              ) : (
                <Ionicons name="send" size={16} color="#040d1a" />
              )}
            </Pressable>
          </View>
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
    height: '80%',
    paddingBottom: 15,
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
    fontSize: 15,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(207, 230, 245, 0.65)',
    fontSize: 10,
  },
  closeBtn: {
    padding: 6,
  },
  listContent: {
    padding: 16,
    gap: 10,
  },
  messageBubble: {
    backgroundColor: '#0e243f',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  authorName: {
    color: '#8fe3f0',
    fontSize: 11,
    fontWeight: '700',
  },
  timeText: {
    color: 'rgba(207, 230, 245, 0.5)',
    fontSize: 10,
  },
  messageContent: {
    color: '#f0f9ff',
    fontSize: 13,
    lineHeight: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(43, 88, 140, 0.35)',
    backgroundColor: '#071527',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#0e243f',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#cfe6f5',
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.45)',
    marginRight: 10,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#8fe3f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
