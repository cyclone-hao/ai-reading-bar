/**
 * POST /api/voice/clone
 * 声音克隆 API — 上传音频创建克隆音色
 *
 * 请求: { name: string, audioBase64: string }
 * 返回: { voiceId: string, name: string }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClonedVoice } from '@/lib/ai/voice-clone';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, audioBase64, audioUrl } = body;

    if (!name) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 });
    }

    if (!audioBase64 && !audioUrl) {
      return NextResponse.json(
        { error: 'audioBase64 or audioUrl is required' },
        { status: 400 }
      );
    }

    // 没有API Key时返回模拟数据
    if (!process.env.DASHSCOPE_API_KEY || process.env.DASHSCOPE_API_KEY === 'sk-your-dashscope-api-key') {
      return NextResponse.json({
        voiceId: `mock_clone_${Date.now()}`,
        name,
        mock: true,
        message: 'DASHSCOPE_API_KEY未配置，返回模拟数据。',
      });
    }

    // 调用 CosyVoice 声音克隆
    const voiceProfile = await createClonedVoice({
      name,
      audioBase64,
      audioUrl,
    });

    return NextResponse.json({
      voiceId: voiceProfile.id,
      name: voiceProfile.name,
      model: voiceProfile.model,
      status: voiceProfile.status,
    });
  } catch (error) {
    console.error('Voice clone API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Voice cloning failed' },
      { status: 500 }
    );
  }
}
