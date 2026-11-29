import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import { JournalSummary } from '../types';
import { ApiService } from '../services/api';

const { width } = Dimensions.get('window');

interface JournalModalProps {
  visible: boolean;
  onClose: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({ visible, onClose }) => {
  const [summary, setSummary] = useState<JournalSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setIsLoading(true);
      ApiService.getJournalSummary()
        .then(setSummary)
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [visible]);

  // Generate 7 simulated points for the 7-day tide wave
  const chartWidth = width - 72;
  const chartHeight = 110;
  const points = [
    { x: 0, y: 70, label: 'T2' },
    { x: chartWidth * 0.16, y: 45, label: 'T3' },
    { x: chartWidth * 0.33, y: 80, label: 'T4' },
    { x: chartWidth * 0.5, y: 30, label: 'T5' },
    { x: chartWidth * 0.66, y: 65, label: 'T6' },
    { x: chartWidth * 0.83, y: 40, label: 'T7' },
    { x: chartWidth, y: 25, label: 'CN' }
  ];

  // SVG Bézier curve path
  const curvePath = `M ${points[0].x} ${points[0].y} ` +
    points.slice(1).map((p, i) => {
      const prev = points[i];
      const cx1 = prev.x + (p.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (p.x - prev.x) / 2;
      const cy2 = p.y;
      return `C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p.x} ${p.y}`;
    }).join(' ');

  const areaPath = `${curvePath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="book-outline" size={18} color="#8fe3f0" />
              <View>
                <Text style={styles.title}>Nhật Ký Cảm Xúc Biển Khơi</Text>
                <Text style={styles.subtitle}>Biểu đồ thủy triều & Lời ấm áp nhận được</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#cfe6f5" />
            </Pressable>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {isLoading ? (
              <ActivityIndicator size="large" color="#8fe3f0" style={{ marginVertical: 40 }} />
            ) : (
              <>
                {/* Mood Wave SVG Card */}
                <View style={styles.chartCard}>
                  <View style={styles.chartHeader}>
                    <Text style={styles.chartTitle}>Sóng Thủy Triều 7 Ngày</Text>
                    <View style={styles.dominantBadge}>
                      <Text style={styles.dominantText}>
                        Chủ đạo: {summary?.dominantMood || 'Bình yên'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.svgWrapper}>
                    <Svg width={chartWidth} height={chartHeight}>
                      <Defs>
                        <LinearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
                          <Stop offset="0%" stopColor="#8fe3f0" stopOpacity="0.4" />
                          <Stop offset="100%" stopColor="#8fe3f0" stopOpacity="0" />
                        </LinearGradient>
                      </Defs>
                      <Path d={areaPath} fill="url(#waveFill)" />
                      <Path d={curvePath} fill="none" stroke="#8fe3f0" strokeWidth="2.5" />
                      {points.map((p, idx) => (
                        <Circle key={idx} cx={p.x} cy={p.y} r="4" fill="#8fe3f0" stroke="#040d1a" strokeWidth="1.5" />
                      ))}
                    </Svg>
                  </View>

                  <View style={styles.daysRow}>
                    {points.map((p, idx) => (
                      <Text key={idx} style={styles.dayLabel}>
                        {p.label}
                      </Text>
                    ))}
                  </View>
                </View>

                {/* Ocean Stats Grid */}
                <View style={styles.statsGrid}>
                  <View style={styles.statBox}>
                    <Text style={styles.statNum}>{summary?.totalSent || 0}</Text>
                    <Text style={styles.statLabel}>Chai đã thả</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statNum}>{summary?.activeDrifting || 0}</Text>
                    <Text style={styles.statLabel}>Đang trôi dạt</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statNum}>{summary?.receivedEmpathy || 0}</Text>
                    <Text style={styles.statLabel}>Lời ấm áp</Text>
                  </View>
                </View>

                {/* Caring Note */}
                <View style={styles.caringCard}>
                  <Ionicons name="sparkles" size={16} color="#fbbf24" />
                  <Text style={styles.caringText}>
                    Dù tâm trạng có lên xuống như từng cơn sóng biển, hãy luôn nhớ rằng sau cơn bão biển sẽ lại lặng yên.
                  </Text>
                </View>
              </>
            )}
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
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  chartCard: {
    backgroundColor: '#0e243f',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(143, 227, 240, 0.25)',
    marginBottom: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  chartTitle: {
    color: '#cfe6f5',
    fontSize: 13,
    fontWeight: '700',
  },
  dominantBadge: {
    backgroundColor: 'rgba(143, 227, 240, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  dominantText: {
    color: '#8fe3f0',
    fontSize: 11,
    fontWeight: '600',
  },
  svgWrapper: {
    alignItems: 'center',
    marginVertical: 6,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(43, 88, 140, 0.3)',
  },
  dayLabel: {
    color: 'rgba(207, 230, 245, 0.6)',
    fontSize: 11,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#0e243f',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(43, 88, 140, 0.4)',
  },
  statNum: {
    color: '#8fe3f0',
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    color: 'rgba(207, 230, 245, 0.65)',
    fontSize: 11,
    marginTop: 4,
  },
  caringCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  caringText: {
    flex: 1,
    color: '#fbbf24',
    fontSize: 11,
    lineHeight: 16,
  },
});
