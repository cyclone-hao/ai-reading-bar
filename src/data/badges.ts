// AI读书吧 — 勋章数据

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  condition: string;
  unlocked: boolean;
  progress: number; // 0-100
}

export const badges: Badge[] = [
  { id: 'bookworm', emoji: '📚', name: '小书虫', condition: '累计阅读 10 小时', unlocked: true, progress: 100 },
  { id: 'poetry-master', emoji: '🎋', name: '古诗小达人', condition: '背会 50 首古诗', unlocked: true, progress: 100 },
  { id: 'voice-actor', emoji: '🎙️', name: '配音大师', condition: '使用自定义声音朗读 10 次', unlocked: true, progress: 100 },
  { id: 'streak', emoji: '🔥', name: '连续打卡', condition: '连续打卡阅读 7 天', unlocked: true, progress: 100 },
  { id: 'explorer', emoji: '🗺️', name: '知识探索家', condition: '使用AI问答 20 次', unlocked: true, progress: 100 },
  { id: 'star', emoji: '🌟', name: '阅读之星', condition: '完成 5 本书目阅读', unlocked: false, progress: 60 },
  { id: 'reading-champ', emoji: '🎤', name: '朗读达人', condition: '诵读 PK 赢得 5 场', unlocked: false, progress: 40 },
  { id: 'vocab-king', emoji: '📖', name: '词汇大王', condition: '积累 100 个新词汇', unlocked: false, progress: 35 },
  { id: 'poem-writer', emoji: '✍️', name: '小诗人', condition: '完成全部古诗背诵', unlocked: false, progress: 20 },
  { id: 'family-reader', emoji: '👨‍👩‍👧', name: '亲子共读', condition: '家人声音朗读 15 次', unlocked: false, progress: 15 },
  { id: 'game-champ', emoji: '🏆', name: '游戏冠军', condition: '猜谜游戏全部通关', unlocked: false, progress: 10 },
  { id: 'month-reader', emoji: '📅', name: '月读达人', condition: '连续阅读 30 天', unlocked: false, progress: 5 },
];
