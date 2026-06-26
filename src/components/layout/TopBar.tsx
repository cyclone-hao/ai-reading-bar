'use client';

import { BookOpen, Clock, User, Mic } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function TopBar() {
  const [time, setTime] = useState('--:--');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="relative z-30 bg-white/80 backdrop-blur-md border-b-2 border-[rgba(255,139,107,.15)] px-10 py-3 flex items-center gap-5 shrink-0 shadow-[0_2px_12px_rgba(180,140,100,.08)]">
      {/* Logo */}
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF8B6B] to-[#FFA64D] flex items-center justify-center text-3xl shadow-[0_3px_12px_rgba(255,139,107,.25),inset_0_1px_0_rgba(255,255,255,.3)] transition-transform hover:scale-105">
        📚
      </div>
      <div>
        <div className="text-3xl font-black bg-gradient-to-r from-[#FF8B6B] via-[#FFA64D] to-[#FF8FAB] bg-clip-text text-transparent tracking-wider leading-tight">
          AI读书吧
        </div>
        <div className="text-sm text-text-dim tracking-wider mt-0.5">
          让孩子爱上阅读 · 智能陪伴成长
        </div>
      </div>

      {/* 语音搜索入口 */}
      <div className="flex-1 flex justify-center px-5">
        <Link
          href="/search"
          className="flex items-center gap-2.5 bg-[rgba(255,240,230,.8)] border-2 border-[rgba(255,139,107,.2)] rounded-[40px] py-2.5 px-6 cursor-pointer transition-all min-w-[320px] hover:border-[#FF8B6B] hover:shadow-shadow-glow"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] flex items-center justify-center text-lg shadow-[0_3px_12px_rgba(255,139,107,.3)]">
            <Mic size={18} className="text-white" />
          </div>
          <span className="text-base text-text-mid truncate">
            试试说：我想听古诗《静夜思》
          </span>
        </Link>
      </div>

      {/* 右侧：时间 + 用户 */}
      <div className="flex items-center gap-3">
        <span className="text-base text-text-dim font-semibold tabular-nums">
          <Clock size={16} className="inline mr-1" />
          {time}
        </span>
        <Link
          href="/growth"
          className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF8FAB] to-[#A78BFA] flex items-center justify-center text-xl cursor-pointer shadow-[0_3px_12px_rgba(255,143,171,.3)] transition-transform hover:scale-110"
        >
          🐼
        </Link>
      </div>
    </header>
  );
}
