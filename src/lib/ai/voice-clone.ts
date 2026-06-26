/**
 * CosyVoice 声音克隆服务
 * 通过阿里云百炼平台 DashScope API 调用
 *
 * 文档: https://help.aliyun.com/zh/model-studio/voice-cloning-user-guide
 * API: https://help.aliyun.com/zh/model-studio/cosyvoice-clone-design-api
 *
 * 流程: 录制10-30秒音频 → 上传创建克隆音色 → 使用克隆音色合成语音
 */

export interface VoiceProfile {
  id: string;
  name: string;
  model: string;
  status: 'creating' | 'ready' | 'failed';
  createdAt: string;
}

export interface CloneVoiceRequest {
  name: string;           // 音色名称前缀
  audioUrl?: string;      // 音频文件URL (OSS等)
  audioBase64?: string;   // 或 base64 编码的音频数据
  targetModel?: string;   // 目标模型，默认 cosyvoice-v2
}

/**
 * 创建克隆音色
 *
 * 注意：CosyVoice 声音克隆需要使用 DashScope SDK
 * 这里提供 HTTP API 封装，适合 Next.js API Route 调用
 */
export async function createClonedVoice(
  request: CloneVoiceRequest
): Promise<VoiceProfile> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not set');

  const targetModel = request.targetModel ?? 'cosyvoice-v2';

  // 使用 DashScope HTTP API 创建克隆音色
  const response = await fetch(
    'https://dashscope.aliyuncs.com/api/v1/services/audio/voice-clone',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: targetModel,
        input: {
          voice_prefix: request.name,
          // 如果有URL，用URL方式；否则用base64
          ...(request.audioUrl
            ? { audio_url: request.audioUrl }
            : { audio_data: request.audioBase64 }),
        },
        parameters: {
          language_hints: ['zh'],
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Voice clone creation failed: ${error}`);
  }

  const result = await response.json();

  return {
    id: result.output?.voice_id ?? `clone_${Date.now()}`,
    name: request.name,
    model: targetModel,
    status: 'ready', // CosyVoice 即传即用，无需等待训练
    createdAt: new Date().toISOString(),
  };
}

/**
 * 查询音色状态
 */
export async function queryVoiceStatus(
  voiceId: string
): Promise<VoiceProfile | null> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not set');

  try {
    const response = await fetch(
      `https://dashscope.aliyuncs.com/api/v1/services/audio/voice-clone/${voiceId}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      }
    );

    if (!response.ok) return null;

    const result = await response.json();
    return {
      id: voiceId,
      name: result.output?.voice_prefix ?? '克隆音色',
      model: result.output?.model ?? 'cosyvoice-v2',
      status: result.output?.status === 'ready' ? 'ready' : 'creating',
      createdAt: result.output?.created_at ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/**
 * 删除克隆音色
 */
export async function deleteClonedVoice(voiceId: string): Promise<boolean> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not set');

  try {
    const response = await fetch(
      `https://dashscope.aliyuncs.com/api/v1/services/audio/voice-clone/${voiceId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      }
    );
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * 列出所有克隆音色
 */
export async function listClonedVoices(): Promise<VoiceProfile[]> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not set');

  try {
    const response = await fetch(
      'https://dashscope.aliyuncs.com/api/v1/services/audio/voice-clone/list',
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      }
    );

    if (!response.ok) return [];

    const result = await response.json();
    return (result.output?.voices ?? []).map((v: Record<string, string>) => ({
      id: v.voice_id,
      name: v.voice_prefix ?? '克隆音色',
      model: v.model ?? 'cosyvoice-v2',
      status: 'ready',
      createdAt: v.created_at ?? new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}
