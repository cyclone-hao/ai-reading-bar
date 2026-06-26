/**
 * useVoiceClone — 声音克隆 Hook
 *
 * 功能：
 * 1. 浏览器录音 (MediaRecorder API)
 * 2. 上传音频创建克隆音色
 * 3. 管理克隆状态
 */

import { useState, useRef, useCallback } from 'react';

export type CloneStatus = 'idle' | 'recording' | 'processing' | 'ready' | 'error';

export interface ClonedVoice {
  id: string;
  name: string;
  emoji: string;
}

interface UseVoiceCloneReturn {
  /** 克隆状态 */
  status: CloneStatus;
  /** 录音时长 (秒) */
  recordingTime: number;
  /** 开始录音 */
  startRecording: () => Promise<void>;
  /** 停止录音并克隆 */
  stopAndClone: () => Promise<void>;
  /** 取消录音 */
  cancelRecording: () => void;
  /** 克隆的音色 */
  clonedVoice: ClonedVoice | null;
  /** 错误信息 */
  error: string | null;
}

const RECORDING_DURATION = 30; // 30秒

export function useVoiceClone(voiceName: string = '家人声音'): UseVoiceCloneReturn {
  const [status, setStatus] = useState<CloneStatus>('idle');
  const [recordingTime, setRecordingTime] = useState(0);
  const [clonedVoice, setClonedVoice] = useState<ClonedVoice | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setRecordingTime(0);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg',
      });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100); // 每100ms收集一次数据
      setStatus('recording');

      // 倒计时
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= RECORDING_DURATION) {
            // 自动停止
            stopAndClone();
            return RECORDING_DURATION;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      setError('无法访问麦克风，请检查权限设置');
      setStatus('error');
    }
  }, []);

  const stopAndClone = useCallback(async () => {
    // 停止录音
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setStatus('processing');

    try {
      // 等待数据收集完成
      await new Promise((r) => setTimeout(r, 500));

      // 将音频转为 base64
      const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
      const base64 = await blobToBase64(audioBlob);

      // 调用克隆API
      const response = await fetch('/api/voice/clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: voiceName,
          audioBase64: base64,
        }),
      });

      const data = await response.json();

      if (data.error) {
        // Mock模式或API错误
        if (data.mock) {
          // 模拟克隆成功
          setClonedVoice({
            id: `mock_clone_${Date.now()}`,
            name: voiceName,
            emoji: '👨‍👩‍👧',
          });
          setStatus('ready');
          return;
        }
        throw new Error(data.error);
      }

      setClonedVoice({
        id: data.voiceId,
        name: voiceName,
        emoji: '👨‍👩‍👧',
      });
      setStatus('ready');
    } catch (err) {
      setError(err instanceof Error ? err.message : '声音克隆失败');
      setStatus('error');
    }
  }, [voiceName]);

  const cancelRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    chunksRef.current = [];
    setRecordingTime(0);
    setStatus('idle');
  }, []);

  return {
    status,
    recordingTime,
    startRecording,
    stopAndClone,
    cancelRecording,
    clonedVoice,
    error,
  };
}

// 辅助函数
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // 去掉 data:audio/xxx;base64, 前缀
      const base64 = result.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
