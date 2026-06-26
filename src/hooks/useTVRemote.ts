/**
 * useTVRemote — TV遥控器适配 Hook
 *
 * 映射遥控器按键到应用操作：
 * - 方向键: 焦点移动
 * - OK/Enter: 确认
 * - 返回: 返回上一页
 * - 数字键: 快捷操作
 */

import { useEffect, useCallback, useState, useRef } from 'react';

interface FocusableElement {
  element: HTMLElement;
  x: number;
  y: number;
}

export function useTVRemote() {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const focusableRef = useRef<FocusableElement[]>([]);

  // 获取所有可聚焦元素
  const refreshFocusables = useCallback(() => {
    const elements = document.querySelectorAll<HTMLElement>(
      'button, a, [tabindex], [role="button"]'
    );
    focusableRef.current = Array.from(elements).map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        element: el,
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    });
  }, []);

  // 找到最近的某个方向的元素
  const findNearest = useCallback(
    (currentIdx: number, direction: 'up' | 'down' | 'left' | 'right') => {
      const items = focusableRef.current;
      if (items.length === 0) return -1;

      const current = items[currentIdx];
      if (!current) return 0;

      let bestIdx = -1;
      let bestDist = Infinity;

      for (let i = 0; i < items.length; i++) {
        if (i === currentIdx) continue;
        const item = items[i];

        const dx = item.x - current.x;
        const dy = item.y - current.y;

        let isDirection = false;
        switch (direction) {
          case 'up': isDirection = dy < -20; break;
          case 'down': isDirection = dy > 20; break;
          case 'left': isDirection = dx < -20; break;
          case 'right': isDirection = dx > 20; break;
        }

        if (isDirection) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        }
      }

      return bestIdx;
    },
    []
  );

  // 处理按键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      refreshFocusables();

      switch (e.key) {
        case 'ArrowUp': {
          e.preventDefault();
          const next = findNearest(focusedIndex, 'up');
          if (next >= 0) setFocusedIndex(next);
          break;
        }
        case 'ArrowDown': {
          e.preventDefault();
          const next = findNearest(focusedIndex, 'down');
          if (next >= 0) setFocusedIndex(next);
          break;
        }
        case 'ArrowLeft': {
          e.preventDefault();
          const next = findNearest(focusedIndex, 'left');
          if (next >= 0) setFocusedIndex(next);
          break;
        }
        case 'ArrowRight': {
          e.preventDefault();
          const next = findNearest(focusedIndex, 'right');
          if (next >= 0) setFocusedIndex(next);
          break;
        }
        case 'Enter': {
          const item = focusableRef.current[focusedIndex];
          if (item?.element) {
            item.element.click();
          }
          break;
        }
      }

      // 聚焦到对应元素
      const target = focusableRef.current[focusedIndex];
      if (target?.element) {
        target.element.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedIndex, findNearest, refreshFocusables]);

  return { focusedIndex, setFocusedIndex };
}
