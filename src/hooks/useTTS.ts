/**
 * useTTS — 语音合成播放控制 Hook
 *
 * 核心功能：
 * 1. 调用 /api/tts 合成语音
 * 2. 播放音频并跟踪播放进度
 * 3. 根据 subtitle 时间戳提供当前高亮字符索引
 */

import { useState, useRef, useCallback, useEffect } from 'react';

export interface SubtitleItem {
  text: string;
  beginTime: number; // ms
  endTime: number;   // ms
}

interface UseTTSOptions {
  voiceId?: string;
  speed?: number;
}

interface UseTTSReturn {
  /** 合成并播放 */
  synthesize: (text: string) => Promise<void>;
  /** 播放 */
  play: () => void;
  /** 暂停 */
  pause: () => void;
  /** 停止 */
  stop: () => void;
  /** 跳转到指定时间 */
  seek: (timeMs: number) => void;
  /** 设置播放速度 */
  setSpeed: (speed: number) => void;
  /** 当前高亮字符索引 (-1 = 未开始) */
  currentCharIndex: number;
  /** 当前播放时间 (ms) */
  currentTime: number;
  /** 总时长 (ms) */
  duration: number;
  /** 播放状态 */
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'ended';
  /** 字幕数据 */
  subtitles: SubtitleItem[];
  /** 是否正在加载 */
  isLoading: boolean;
}

export function useTTS(options?: UseTTSOptions): UseTTSReturn {
  const [status, setStatus] = useState<UseTTSReturn['status']>('idle');
  const [currentCharIndex, setCurrentCharIndex] = useState(-1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number>(0);
  const speedRef = useRef(options?.speed ?? 1.0);

  // 每帧更新高亮字符
  const updateHighlight = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;

    const timeMs = audio.currentTime * 1000;
    setCurrentTime(timeMs);

    // 二分查找当前字符
    let low = 0;
    let high = subtitles.length - 1;
    let found = -1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const sub = subtitles[mid];

      if (timeMs >= sub.beginTime && timeMs <= sub.endTime) {
        found = mid;
        break;
      } else if (timeMs < sub.beginTime) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    }

    if (found >= 0) {
      setCurrentCharIndex(found);
    } else if (subtitles.length > 0 && timeMs > subtitles[subtitles.length - 1].endTime) {
      // 已播放完
      setCurrentCharIndex(subtitles.length - 1);
    }

    rafRef.current = requestAnimationFrame(updateHighlight);
  }, [subtitles]);

  // 合成并播放
  const synthesize = useCallback(async (text: string) => {
    setStatus('loading');
    setCurrentCharIndex(-1);
    setCurrentTime(0);

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceId: options?.voiceId ?? 'aitong',
          speed: speedRef.current,
        }),
      });

      const data = await response.json();

      if (data.error) {
        console.error('TTS error:', data.error);
        setStatus('idle');
        return;
      }

      setSubtitles(data.subtitles || []);
      setDuration(data.duration || 0);

      // 创建音频元素
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      if (data.audioUrl && data.audioUrl.startsWith('data:')) {
        const audio = new Audio(data.audioUrl);
        audio.playbackRate = speedRef.current;
        audioRef.current = audio;

        audio.addEventListener('ended', () => {
          setStatus('ended');
          setCurrentCharIndex(-1);
          cancelAnimationFrame(rafRef.current);
        });

        audio.addEventListener('play', () => {
          setStatus('playing');
          rafRef.current = requestAnimationFrame(updateHighlight);
        });

        audio.addEventListener('pause', () => {
          setStatus('paused');
          cancelAnimationFrame(rafRef.current);
        });

        // 自动播放
        await audio.play();
      } else {
        // 没有音频URL（mock模式），使用定时器模拟
        setStatus('playing');
        simulatePlayback(data.subtitles || [], data.duration || text.length * 300);
      }
    } catch (error) {
      console.error('TTS synthesis failed:', error);
      setStatus('idle');
    }
  }, [options?.voiceId, updateHighlight]);

  // 模拟播放（无音频时使用）
  const simulatePlayback = useCallback((subs: SubtitleItem[], totalDuration: number) => {
    const startTime = Date.now();
    const speed = speedRef.current;

    function tick() {
      const elapsed = (Date.now() - startTime) * speed;
      setCurrentTime(elapsed);

      if (elapsed >= totalDuration) {
        setStatus('ended');
        setCurrentCharIndex(-1);
        return;
      }

      // 查找当前字符
      for (let i = 0; i < subs.length; i++) {
        if (elapsed >= subs[i].beginTime && elapsed <= subs[i].endTime) {
          setCurrentCharIndex(i);
          break;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const play = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play();
    } else if (status === 'paused') {
      setStatus('playing');
      // 恢复模拟播放
    }
  }, [status]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    } else {
      setStatus('paused');
      cancelAnimationFrame(rafRef.current);
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    cancelAnimationFrame(rafRef.current);
    setStatus('idle');
    setCurrentCharIndex(-1);
    setCurrentTime(0);
  }, []);

  const seek = useCallback((timeMs: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = timeMs / 1000;
      setCurrentTime(timeMs);
    }
  }, []);

  const setSpeed = useCallback((speed: number) => {
    speedRef.current = speed;
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, []);

  // 清理
  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return {
    synthesize,
    play,
    pause,
    stop,
    seek,
    setSpeed,
    currentCharIndex,
    currentTime,
    duration,
    status,
    subtitles,
    isLoading: status === 'loading',
  };
}
