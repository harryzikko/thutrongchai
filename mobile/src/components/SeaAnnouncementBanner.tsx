import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SeaAnnouncement } from '../types';
import { ApiService } from '../services/api';
import { SoundService } from '../services/soundService';

export const SeaAnnouncementBanner: React.FC = () => {
  const [announcement, setAnnouncement] = useState<SeaAnnouncement | null>(null);
  const [reactions, setReactions] = useState<{ [key: string]: number }>({
    heart: 0,
    wave: 0,
    sparkle: 0
  });

  const fetchAnnouncement = async () => {
    try {
      const res = await ApiService.getSeaAnnouncement();
      if (res.announcement && res.announcement.active) {
        setAnnouncement(res.announcement);
        setReactions(res.announcement.reactions || { heart: 0, wave: 0, sparkle: 0 });
      } else {
        setAnnouncement(null);
      }
    } catch {
      setAnnouncement(null);
    }
  };

  useEffect(() => {
    fetchAnnouncement();
  }, []);

  if (!announcement || !announcement.active) {
    return null;
  }

  const handleReact = async (type: 'heart' | 'wave' | 'sparkle') => {
    SoundService.triggerGentleTap();
    setReactions((prev) => ({ ...prev, [type]: (prev[type] || 0) + 1 }));
    try {
      await ApiService.reactAnnouncement(type);
    } catch {
      // Ignored
    }
  };

  return (
    <View style={styles.bannerContainer}>
      <View style={styles.titleRow}>
        <Ionicons name="megaphone-outline" size={15} color="#8fe3f0" />
        <Text style={styles.title}>{announcement.title}</Text>
      </View>
      <Text style={styles.content}>{announcement.content}</Text>

      {/* Reaction Buttons */}
      <View style={styles.reactionsRow}>
        <Pressable style={styles.reactionBtn} onPress={() => handleReact('heart')}>
          <Text style={styles.emoji}>❤️</Text>
          <Text style={styles.reactionCount}>{reactions.heart || 0}</Text>
        </Pressable>
        <Pressable style={styles.reactionBtn} onPress={() => handleReact('wave')}>
          <Text style={styles.emoji}>🌊</Text>
          <Text style={styles.reactionCount}>{reactions.wave || 0}</Text>
        </Pressable>
        <Pressable style={styles.reactionBtn} onPress={() => handleReact('sparkle')}>
          <Text style={styles.emoji}>✨</Text>
          <Text style={styles.reactionCount}>{reactions.sparkle || 0}</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
    backgroundColor: 'rgba(14, 36, 63, 0.85)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.35)',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  title: {
    color: '#8fe3f0',
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    color: 'rgba(207, 230, 245, 0.85)',
    fontSize: 11,
    lineHeight: 16,
  },
  reactionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  reactionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#08172c',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  emoji: {
    fontSize: 11,
  },
  reactionCount: {
    color: '#cfe6f5',
    fontSize: 10,
    fontWeight: '600',
  },
});
