import { MoodType, TopicType } from './types';

export const TOPICS: TopicType[] = [
  'Áp lực thi cử',
  'Công việc',
  'Gia đình',
  'Tình cảm',
  'Cô đơn',
  'Xa nhà',
  'Bản thân',
  'Khác'
];

export const MOODS: {
  id: string;
  label: MoodType;
  emoji: string;
  subtitle: string;
  themeColor: 'teal' | 'amber' | 'violet';
  feedbackSentence: string;
}[] = [
  {
    id: 'binh-yen',
    label: 'Bình yên',
    emoji: '🌿',
    subtitle: 'Sóng lặng',
    themeColor: 'teal',
    feedbackSentence: 'Biển lưu giữ sự bình thản quý giá này cùng bạn.'
  },
  {
    id: 'vui',
    label: 'Vui',
    emoji: '✨',
    subtitle: 'Lấp lánh',
    themeColor: 'amber',
    feedbackSentence: 'Gửi chút niềm vui vào chai để sưởi ấm một ai đó ngoài khơi xa.'
  },
  {
    id: 'met',
    label: 'Mệt',
    emoji: '🌙',
    subtitle: 'Chùng chình',
    themeColor: 'teal',
    feedbackSentence: 'Hãy thả lỏng vai. Đêm nay biển sẽ ru bạn ngủ.'
  },
  {
    id: 'lo-au',
    label: 'Lo âu',
    emoji: '🌧️',
    subtitle: 'Sóng cồn',
    themeColor: 'violet',
    feedbackSentence: 'Hít một hơi sâu... Sóng biển sẽ cuốn trôi những âu lo.'
  },
  {
    id: 'buon',
    label: 'Buồn',
    emoji: '💧',
    subtitle: 'Mưa đêm',
    themeColor: 'violet',
    feedbackSentence: 'Bạn được phép buồn. Nước biển mặn như nước mắt vậy.'
  },
  {
    id: 'co-don',
    label: 'Cô đơn',
    emoji: '🕯️',
    subtitle: 'Trôi dạt',
    themeColor: 'teal',
    feedbackSentence: 'Trong màn đêm bao la, luôn có ai đó cùng hướng về biển.'
  }
];

export const COMMUNITY_COUNT_THRESHOLD = 20;
export const GENERIC_MOOD_SENTENCE = 'Còn nhiều người khác cũng như bạn';

export const COMFORT_REPLY_TEMPLATES = [
  'Mình hiểu cảm giác đó, bạn không một mình.',
  'Điều từng giúp mình lúc như vậy là…',
  'Bạn đã cố gắng nhiều rồi.',
  'Mình không có lời khuyên, nhưng mình ở đây nghe bạn.'
];
