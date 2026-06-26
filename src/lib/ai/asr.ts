/**
 * Paraformer ASR (语音识别) 服务
 * 通过阿里云百炼平台 DashScope API 调用
 *
 * 文档: https://help.aliyun.com/zh/model-studio/paraformer-real-time-speech-recognition-python-sdk
 */

import WebSocket from 'ws';

const ASR_WS_URL = 'wss://dashscope.aliyuncs.com/api-ws/v1/inference';

export interface ASRResult {
  text: string;
  confidence: number;
  isFinal: boolean;
}

/**
 * 实时流式语音识别
 *
 * 使用 Paraformer-realtime-v2 WebSocket API
 * 返回一个对象，包含 sendAudio / onResult / stop 方法
 */
export function createRealtimeASR(options?: {
  language?: string; // 默认 'zh'
  sampleRate?: number; // 默认 16000
}) {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not set');

  const language = options?.language ?? 'zh';
  const sampleRate = options?.sampleRate ?? 16000;
  const taskId = `asr_${Date.now()}_${Math.random().toString(36).slice(2)}`;

  let ws: WebSocket | null = null;
  let resultCallback: ((result: ASRResult) => void) | null = null;

  return {
    /** 开始识别 */
    async start(onResult: (result: ASRResult) => void) {
      resultCallback = onResult;

      ws = new WebSocket(ASR_WS_URL, {
        headers: {
          'Authorization': `bearer ${apiKey}`,
          'X-DashScope-DataInspection': 'enable',
        },
      });

      return new Promise<void>((resolve, reject) => {
        ws!.on('open', () => {
          // 发送 run-task 指令
          ws!.send(JSON.stringify({
            header: {
              message_id: taskId,
              task_id: taskId,
              action: 'run-task',
              streaming: 'duplex',
            },
            payload: {
              model: 'paraformer-realtime-v2',
              task_group: 'audio',
              task: 'asr',
              function: 'recognition',
              parameters: {
                sample_rate: sampleRate,
                format: 'pcm',
                enable_punctuation_prediction: true,
                enable_inverse_text_normalization: true,
                language_hints: [language],
              },
              input: {},
            },
          }));
        });

        ws!.on('message', (data: WebSocket.Data) => {
          try {
            const message = JSON.parse(data.toString());

            if (message.header?.action === 'task-started') {
              resolve();
            }

            if (message.header?.action === 'result-generated') {
              const sentence = message.payload?.output?.sentence;
              if (sentence) {
                resultCallback?.({
                  text: sentence.text ?? '',
                  confidence: sentence.confidence ?? 0,
                  isFinal: sentence.end_time !== undefined,
                });
              }
            }

            if (message.header?.action === 'task-finished') {
              resultCallback?.({
                text: '',
                confidence: 1,
                isFinal: true,
              });
            }
          } catch {
            // 忽略非JSON消息
          }
        });

        ws!.on('error', (err) => {
          reject(new Error(`ASR WebSocket error: ${err.message}`));
        });

        // 超时
        setTimeout(() => {
          if (ws?.readyState === WebSocket.CONNECTING) {
            reject(new Error('ASR connection timeout'));
          }
        }, 10000);
      });
    },

    /** 发送音频数据 */
    sendAudio(audioData: Buffer) {
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(audioData);
      }
    },

    /** 停止识别 */
    stop() {
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          header: {
            message_id: `${taskId}_finish`,
            task_id: taskId,
            action: 'finish-task',
            streaming: 'duplex',
          },
        }));
        setTimeout(() => ws?.close(), 2000);
      }
    },

    /** 关闭连接 */
    close() {
      ws?.close();
      ws = null;
    },
  };
}

/**
 * 文件语音识别（非实时）
 * 适合录制完成后整体识别
 */
export async function transcribeAudio(
  audioBuffer: Buffer,
  options?: {
    format?: 'wav' | 'mp3' | 'pcm';
    sampleRate?: number;
    language?: string;
  }
): Promise<string> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not set');

  // 对于简单的文件识别，使用HTTP API
  const formData = new FormData();
  const uint8 = new Uint8Array(audioBuffer);
  const blob = new Blob([uint8], { type: `audio/${options?.format ?? 'wav'}` });
  formData.append('audio', blob, 'audio.wav');

  const response = await fetch(
    'https://dashscope.aliyuncs.com/api/v1/services/audio/asr/transcription',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(`ASR transcription failed: ${response.statusText}`);
  }

  const result = await response.json();
  return result.output?.text ?? '';
}
