/**
 * GET /api/voice/list
 * 获取所有可用音色（预置 + 克隆）
 *
 * 返回: { voices: VoiceItem[] }
 */

import { NextResponse } from 'next/server';
import { getPresetVoices } from '@/lib/ai/tts';
import { listClonedVoices } from '@/lib/ai/voice-clone';

export async function GET() {
  try {
    // 预置音色
    const presetVoices = getPresetVoices().map((v) => ({
      id: v.id,
      name: v.name,
      emoji: v.emoji,
      description: v.description,
      tag: v.tag,
      type: 'preset' as const,
    }));

    // 克隆音色
    let clonedVoiceList: Array<{
      id: string;
      name: string;
      type: 'cloned';
      emoji: string;
    }> = [];

    if (process.env.DASHSCOPE_API_KEY && process.env.DASHSCOPE_API_KEY !== 'sk-your-dashscope-api-key') {
      const cloned = await listClonedVoices();
      clonedVoiceList = cloned.map((v) => ({
        id: v.id,
        name: v.name,
        type: 'cloned' as const,
        emoji: '👨‍👩‍👧',
      }));
    }

    return NextResponse.json({
      voices: [...presetVoices, ...clonedVoiceList],
    });
  } catch (error) {
    console.error('Voice list API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to list voices' },
      { status: 500 }
    );
  }
}
