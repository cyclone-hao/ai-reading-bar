/**
 * useCharHighlight — 逐字高亮引擎 Hook
 *
 * 根据TTS播放进度，计算每个字符的显示状态：
 * - 'reading' — 当前正在朗读的字（红色+黄色背景）
 * - 'read' — 已经读过的字（淡褐色）
 * - '' — 未读的字（默认深褐色）
 */

import { useMemo } from 'react';

export type CharStatus = 'reading' | 'read' | '';

export interface CharItem {
  char: string;
  status: CharStatus;
  index: number;
}

/**
 * 将文本分割为字符数组，并根据当前高亮索引标记状态
 *
 * @param text - 要显示的文本
 * @param currentCharIndex - 当前TTS高亮的字符索引 (-1 = 未开始)
 * @param startIndex - 本页文本在全文中的起始偏移
 */
export function useCharHighlight(
  text: string,
  currentCharIndex: number,
  startIndex: number = 0
): CharItem[] {
  return useMemo(() => {
    if (!text) return [];

    const chars: CharItem[] = [];
    let charIdx = startIndex;

    for (const char of text) {
      // 换行和空格保留但不参与高亮计数
      if (char === '\n') {
        chars.push({ char: '\n', status: '', index: -1 });
        continue;
      }

      let status: CharStatus = '';
      if (currentCharIndex >= 0) {
        if (charIdx < currentCharIndex) {
          status = 'read';
        } else if (charIdx === currentCharIndex) {
          status = 'reading';
        }
      }

      chars.push({ char, status, index: charIdx });
      charIdx++;
    }

    return chars;
  }, [text, currentCharIndex, startIndex]);
}

/**
 * 获取字符的CSS类名
 */
export function getCharClassName(status: CharStatus): string {
  switch (status) {
    case 'reading':
      return 'text-[#d84020] font-bold bg-[rgba(255,160,60,.3)] shadow-[0_0_4px_rgba(255,100,50,.2)] transition-all duration-75 scale-110 inline-block';
    case 'read':
      return 'text-[#8a7050] transition-colors duration-100';
    default:
      return 'text-[#3a2810] transition-colors duration-100';
  }
}
