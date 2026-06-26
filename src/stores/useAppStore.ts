/**
 * Zustand 全局状态管理
 */

import { create } from 'zustand';

// ===== 应用状态 =====
interface AppState {
  currentPage: string;
  user: {
    name: string;
    avatar: string;
    grade: string;
  } | null;
  setUser: (user: AppState['user']) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: '/',
  user: null,
  setUser: (user) => set({ user }),
}));

// ===== 阅读状态 =====
interface ReadingState {
  currentBookId: string | null;
  currentPageIndex: number;
  totalDuration: number; // 累计阅读时长(ms)
  booksCompleted: string[];
  setCurrentBook: (bookId: string | null) => void;
  setCurrentPage: (index: number) => void;
  addReadingTime: (ms: number) => void;
  markBookCompleted: (bookId: string) => void;
}

export const useReadingStore = create<ReadingState>((set) => ({
  currentBookId: null,
  currentPageIndex: 0,
  totalDuration: 0,
  booksCompleted: [],
  setCurrentBook: (bookId) => set({ currentBookId: bookId, currentPageIndex: 0 }),
  setCurrentPage: (index) => set({ currentPageIndex: index }),
  addReadingTime: (ms) => set((state) => ({ totalDuration: state.totalDuration + ms })),
  markBookCompleted: (bookId) =>
    set((state) => ({
      booksCompleted: state.booksCompleted.includes(bookId)
        ? state.booksCompleted
        : [...state.booksCompleted, bookId],
    })),
}));

// ===== 语音状态 =====
interface VoiceState {
  selectedVoiceId: string;
  selectedVoiceName: string;
  clonedVoices: Array<{ id: string; name: string; emoji: string }>;
  setSelectedVoice: (id: string, name: string) => void;
  addClonedVoice: (voice: { id: string; name: string; emoji: string }) => void;
  removeClonedVoice: (id: string) => void;
}

export const useVoiceStore = create<VoiceState>((set) => ({
  selectedVoiceId: 'aitong',
  selectedVoiceName: '温柔姐姐音',
  clonedVoices: [],
  setSelectedVoice: (id, name) => set({ selectedVoiceId: id, selectedVoiceName: name }),
  addClonedVoice: (voice) =>
    set((state) => ({
      clonedVoices: [...state.clonedVoices, voice],
    })),
  removeClonedVoice: (id) =>
    set((state) => ({
      clonedVoices: state.clonedVoices.filter((v) => v.id !== id),
    })),
}));
