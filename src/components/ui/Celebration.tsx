'use client';

import { useEffect, useRef } from 'react';

interface CelebrationProps {
  active: boolean;
}

export function Celebration({ active }: CelebrationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || !containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = '';
    container.style.display = 'block';

    const colors = ['#5ba3ff', '#b47cff', '#5ae0a0', '#ffa040', '#ff70a0', '#ffd040'];
    for (let i = 0; i < 60; i++) {
      const confetti = document.createElement('div');
      const size = 6 + Math.random() * 10;
      confetti.className = 'absolute top-[-12px] rounded-sm';
      confetti.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        animation: confettiFall ${2 + Math.random() * 1.5}s ease-out forwards;
        animation-delay: ${Math.random() * 0.5}s;
      `;
      container.appendChild(confetti);
    }

    const timer = setTimeout(() => {
      container.style.display = 'none';
      container.innerHTML = '';
    }, 3500);

    return () => clearTimeout(timer);
  }, [active]);

  if (!active) return null;

  return (
    <>
      <style jsx global>{`
        @keyframes confettiFall {
          0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg) scale(0.6); opacity: 0; }
        }
      `}</style>
      <div
        ref={containerRef}
        className="fixed inset-0 pointer-events-none z-[9990] overflow-hidden"
      />
    </>
  );
}
