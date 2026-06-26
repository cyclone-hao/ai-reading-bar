/**
 * POST /api/tts
 * 语音合成 API — 文字转语音 (CosyVoice)
 *
 * 请求: { text: string, voiceId: string, speed?: number }
 * 返回: { audioUrl: string, subtitles: SubtitleItem[], duration: number }
 */

import { NextRequest, NextResponse } from 'next/server';
import { synthesizeSpeech } from '@/lib/ai/tts';

// 音频缓存 (开发期内存缓存，生产期应使用 Redis/OSS)
const audioCache = new Map<string, {
  audioBase64: string;
  subtitles: Array<{ text: string; beginTime: number; endTime: number }>;
  duration: number;
}>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, voiceId = 'aitong', speed = 1.0 } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'text is required' },
        { status: 400 }
      );
    }

    // 检查缓存
    const cacheKey = `${voiceId}:${speed}:${text.slice(0, 100)}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        audioUrl: `data:audio/mp3;base64,${cached.audioBase64}`,
        subtitles: cached.subtitles,
        duration: cached.duration,
        cached: true,
      });
    }

    // 检查API Key
    if (!process.env.DASHSCOPE_API_KEY || process.env.DASHSCOPE_API_KEY === 'sk-your-dashscope-api-key') {
      // 没有API Key时返回模拟数据
      const mockSubtitles = generateMockSubtitles(text);
      const mockAudioBase64 = '';
      return NextResponse.json({
        audioUrl: '',
        subtitles: mockSubtitles,
        duration: text.length * 300,
        mock: true,
        message: 'DASHSCOPE_API_KEY未配置，返回模拟数据。请在.env.local中配置API Key以启用真实TTS。',
      });
    }

    // 调用 CosyVoice TTS
    const result = await synthesizeSpeech(text, voiceId, { speed });

    // 缓存结果
    const audioBase64 = result.audio.toString('base64');
    audioCache.set(cacheKey, {
      audioBase64,
      subtitles: result.subtitles,
      duration: result.duration,
    });

    // 限制缓存大小
    if (audioCache.size > 100) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }

    return NextResponse.json({
      audioUrl: `data:audio/mp3;base64,${audioBase64}`,
      subtitles: result.subtitles,
      duration: result.duration,
    });
  } catch (error) {
    console.error('TTS API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'TTS synthesis failed' },
      { status: 500 }
    );
  }
}

/**
 * 生成模拟字幕数据（无API Key时使用）
 * 每个字大约 250-350ms
 */
function generateMockSubtitles(text: string) {
  const subtitles = [];
  let currentTime = 0;
  const chars = text.replace(/\n/g, '');

  for (const char of chars) {
    if (char === ' ' || char === ' ') continue;
    const duration = 200 + Math.random() * 150; // 200-350ms per char
    subtitles.push({
      text: char,
      beginTime: currentTime,
      endTime: currentTime + duration,
    });
    currentTime += duration;
  }

  return subtitles;
}
