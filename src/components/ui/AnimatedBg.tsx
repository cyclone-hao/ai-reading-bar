'use client';

import { useEffect, useRef } from 'react';

const BUBBLE_COLORS = [
  'rgba(255,180,140,.12)',
  'rgba(167,139,250,.10)',
  'rgba(109,212,161,.08)',
  'rgba(255,208,77,.08)',
];

export function AnimatedBg() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = '';

    for (let i = 0; i < 18; i++) {
      const bubble = document.createElement('div');
      const size = 100 + Math.random() * 280;
      bubble.className = 'absolute rounded-full opacity-[0.15] animate-[floatBubble_18s_ease-in-out_infinite]';
      bubble.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        background: ${BUBBLE_COLORS[i % BUBBLE_COLORS.length]};
        animation-duration: ${14 + Math.random() * 10}s;
        animation-delay: ${Math.random() * 5}s;
      `;
      container.appendChild(bubble);
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
    />
  );
}
