/**
 * CosyVoice TTS (语音合成) 服务
 * 通过阿里云百炼平台 DashScope HTTP REST API 调用
 *
 * 文档: https://help.aliyun.com/zh/model-studio/cosyvoice-tts-http-api
 * 声音复刻: https://help.aliyun.com/zh/model-studio/voice-cloning-user-guide
 */

/** 字级时间戳 */
export interface SubtitleItem {
  text: string;       // 单个字符
  beginTime: number;  // 开始时间 (ms)
  endTime: number;    // 结束时间 (ms)
}

/** TTS 合成结果 */
export interface TTSResult {
  audio: Buffer;         // 音频数据 (MP3)
  subtitles: SubtitleItem[]; // 字级时间戳
  duration: number;      // 总时长 (ms)
}

/** 预置音色 */
export const PRESET_VOICES = [
  {
    id: 'longxiaochun',
    name: '温柔姐姐音',
    emoji: '👧',
    description: '标准普通话 · 温柔甜美 · 节奏稳定',
    tag: '推荐',
  },
  {
    id: 'longxiaoxia',
    name: '小朋友同伴音',
    emoji: '🐸',
    description: '活泼可爱 · 童声感染力强',
    tag: null,
  },
  {
    id: 'longshu',
    name: '爷爷讲故事音',
    emoji: '👴',
    description: '低沉醇厚 · 故事感强 · 温暖亲切',
    tag: null,
  },
];

// DashScope 非实时 TTS HTTP API
const TTS_HTTP_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text2audio/text-to-audio';

/**
 * 合成语音 — DashScope HTTP REST API (非实时)
 *
 * 使用 CosyVoice 模型通过标准 HTTP POST 调用
 * 返回 MP3 音频 + 字级时间戳（用于逐字高亮）
 */
export async function synthesizeSpeech(
  text: string,
  voiceId: string = 'longxiaochun',
  options?: {
    speed?: number;  // 语速: 0.5-2.0, 默认 1.0
    volume?: number; // 音量: 0-100, 默认 50
    pitch?: number;  // 音调: 0.5-2.0, 默认 1.0
    format?: 'mp3' | 'wav';
  }
): Promise<TTSResult> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not set');

  const format = options?.format ?? 'mp3';

  const requestBody = {
    model: 'cosyvoice-v1',
    input: {
      text: text,
    },
    parameters: {
      voice: voiceId,
      format: format,
      sample_rate: 22050,
      volume: options?.volume ?? 50,
      rate: options?.speed ?? 1.0,
      pitch: options?.pitch ?? 1.0,
      enable_word_level_timestamp: true,  // 开启字级时间戳
    },
  };

  console.log('[TTS] Synthesizing:', text.slice(0, 50) + '...', 'voice:', voiceId);

  const response = await fetch(TTS_HTTP_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'X-DashScope-DataInspection': 'enable',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[TTS] API Error:', response.status, errorText);
    throw new Error(`TTS API error ${response.status}: ${errorText}`);
  }

  const contentType = response.headers.get('content-type') || '';

  let audioBuffer: Buffer;
  let subtitles: SubtitleItem[] = [];
  let duration = 0;

  if (contentType.includes('application/json')) {
    // JSON响应 — 包含音频URL或base64 + 字幕
    const data = await response.json();
    console.log('[TTS] JSON Response keys:', Object.keys(data));

    if (data.output?.audio) {
      // base64编码的音频
      audioBuffer = Buffer.from(data.output.audio, 'base64');
    } else if (data.output?.audio_url) {
      // 音频URL
      const audioResp = await fetch(data.output.audio_url);
      const arrayBuf = await audioResp.arrayBuffer();
      audioBuffer = Buffer.from(arrayBuf);
    } else {
      throw new Error('TTS response missing audio data');
    }

    // 提取字级时间戳
    if (data.output?.word_level_timestamps) {
      subtitles = data.output.word_level_timestamps.map(
        (w: { word?: string; text?: string; begin_time?: number; start_time?: number; end_time?: number }) => ({
          text: w.word || w.text || '',
          beginTime: w.begin_time ?? w.start_time ?? 0,
          endTime: w.end_time ?? 0,
        })
      );
    }

    duration = subtitles.length > 0
      ? subtitles[subtitles.length - 1].endTime
      : (data.output?.duration ?? audioBuffer.length / 44100 * 1000);
  } else {
    // 直接返回二进制音频数据
    const arrayBuf = await response.arrayBuffer();
    audioBuffer = Buffer.from(arrayBuf);

    // 没有字幕信息，用字符数估算时长
    // 中文大约每秒4-5个字
    const charCount = text.replace(/\s/g, '').length;
    duration = charCount * 250; // 每字约250ms
  }

  // 如果没有时间戳，生成均匀分布的模拟时间戳
  if (subtitles.length === 0) {
    subtitles = generateEvenSubtitles(text, duration);
  }

  console.log(`[TTS] Done: ${audioBuffer.length} bytes, ${subtitles.length} chars, ${duration}ms`);

  return { audio: audioBuffer, subtitles, duration };
}

/**
 * 生成均匀分布的模拟字幕（当API未返回时间戳时使用）
 */
function generateEvenSubtitles(text: string, totalDuration: number): SubtitleItem[] {
  const chars = text.replace(/\n/g, '').split('');
  if (chars.length === 0) return [];

  const charDuration = totalDuration / chars.length;
  return chars.map((char, i) => ({
    text: char,
    beginTime: Math.round(i * charDuration),
    endTime: Math.round((i + 1) * charDuration),
  }));
}

/**
 * 获取预置音色列表
 */
export function getPresetVoices() {
  return PRESET_VOICES;
}

/**
 * 格式化时长
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
