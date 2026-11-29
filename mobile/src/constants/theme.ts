import { MoodType, TopicType } from '../types';

export const COLORS = {
  background: '#040d1a',
  backgroundDeep: '#020710',
  surface: '#0a1d35',
  surfaceCard: '#0e243f',
  surfaceCardBorder: 'rgba(43, 88, 140, 0.45)',
  surfaceHighlight: '#152e4e',
  
  primary: '#8fe3f0',
  primaryGlow: 'rgba(143, 227, 240, 0.35)',
  secondary: '#cfe6f5',
  
  gold: '#f59e0b',
  goldGlow: 'rgba(245, 158, 11, 0.35)',
  
  text: '#f0f9ff',
  textSecondary: '#cfe6f5',
  textMuted: 'rgba(207, 230, 245, 0.65)',
  
  danger: '#f43f5e',
  success: '#10b981',
  warning: '#fbbf24',
};

export const TOPICS: TopicType[] = [
  'Tình cảm',
  'Áp lực thi cử',
  'Công việc',
  'Gia đình',
  'Cô đơn',
  'Xa nhà',
  'Bản thân',
  'Tâm sự',
  'Khác'
];

export const MOODS: { label: MoodType; icon: string; color: string }[] = [
  { label: 'Bình yên', icon: 'water', color: '#8fe3f0' },
  { label: 'Vui', icon: 'sunny', color: '#fbbf24' },
  { label: 'Mệt', icon: 'moon', color: '#94a3b8' },
  { label: 'Lo âu', icon: 'pulse', color: '#f87171' },
  { label: 'Buồn', icon: 'rainy', color: '#60a5fa' },
  { label: 'Cô đơn', icon: 'planet', color: '#c084fc' },
];

export const PRESET_DURATIONS = [
  { id: '1h', label: '1 giờ', ms: 3600000, days: 1 / 24 },
  { id: '6h', label: '6 giờ', ms: 6 * 3600000, days: 6 / 24 },
  { id: '12h', label: '12 giờ', ms: 12 * 3600000, days: 12 / 24 },
  { id: '24h', label: '24 giờ', ms: 24 * 3600000, days: 1 },
  { id: '7d', label: '7 ngày', ms: 7 * 86400000, days: 7 },
  { id: '30d', label: '30 ngày', ms: 30 * 86400000, days: 30 },
  { id: '100d', label: '100 ngày', ms: 100 * 86400000, days: 100 },
  { id: '365d', label: '365 ngày', ms: 365 * 86400000, days: 365 },
] as const;

// In-App Purchase Cosmetic Skins & Items
export const MONETIZATION_ITEMS = [
  {
    id: 'sub_lighthouse_keeper',
    title: 'Gói Người Giữ Hải Đăng',
    subtitle: 'Vớt chai không giới hạn • Giữ trọn vẹn ký ức',
    price: '29.000đ / tháng',
    type: 'subscription' as const,
    badge: 'Phổ biến nhất',
    perks: [
      'Vớt chai không giới hạn mỗi ngày (bình thường 5 lượt)',
      'Lưu trữ không giới hạn Chai Hẹn Giờ tương lai',
      'Huy hiệu ngọn hải đăng hoàng kim bên cạnh tên',
      'Xem biểu đồ phân tích tâm trạng 30 ngày chuyên sâu'
    ]
  },
  {
    id: 'skin_amber_bottle',
    title: 'Chai Hổ Phách Cổ Điển',
    subtitle: 'Vỏ chai ánh vàng hổ phách tỏa sáng dịu dàng trên biển đêm',
    price: '15.000đ',
    type: 'one_time' as const,
    perks: ['Giao diện chai hổ phách tỏa sáng trong túi đồ']
  },
  {
    id: 'skin_luminescent_parchment',
    title: 'Giấy Điệp Dạ Quang',
    subtitle: 'Mảnh giấy phát sáng huỳnh quang xanh ngọc dưới đáy đại dương',
    price: '15.000đ',
    type: 'one_time' as const,
    perks: ['Hiệu ứng giấy phát sáng xanh ngọc khi người lạ mở thư']
  }
];
