'use client';

import Link from 'next/link';
import { Mic, ChevronRight } from 'lucide-react';

/* ── 功能卡片数据 ── */
const features = [
  {
    emoji: '📖',
    title: '快乐读书吧',
    desc: '3D翻页 · AI智能伴读 · 逐字高亮',
    href: '/reading',
    gradient: 'from-[#FF8B6B] to-[#FF6B5A]',
    glow: 'rgba(255,139,107,.2)',
  },
  {
    emoji: '🎋',
    title: '必背古诗',
    desc: '1-6年级必背 · 朗读评分 · 拼音标注',
    href: '/poetry',
    gradient: 'from-[#A78BFA] to-[#8B6FE0]',
    glow: 'rgba(167,139,250,.2)',
  },
  {
    emoji: '🎮',
    title: '趣味游戏',
    desc: '诵读PK · 我说你猜 · 寓教于乐',
    href: '/game',
    gradient: 'from-[#6DD4A1] to-[#4DC08A]',
    glow: 'rgba(109,212,161,.2)',
  },
  {
    emoji: '🌟',
    title: '成长中心',
    desc: '阅读报告 · 勋章荣誉 · 家长管理',
    href: '/growth',
    gradient: 'from-[#FFA64D] to-[#FF8B6B]',
    glow: 'rgba(255,166,77,.2)',
  },
];

/* ── 快捷按钮数据 ── */
const quickBtns = [
  { emoji: '🎙️', label: 'AI伴读', href: '/voice' },
  { emoji: '🔍', label: '智能检索', href: '/search' },
  { emoji: '📕', label: '继续阅读', href: '/reading' },
  { emoji: '👨‍👩‍👧', label: '家长端', href: '/growth' },
];

export default function HomePage() {
  return (
    <div className="h-full flex flex-col items-center px-14 py-5 overflow-y-auto">
      {/* ── Hero ── */}
      <div className="text-center mb-6 shrink-0">
        <h1 className="text-6xl font-black mb-3 leading-tight">
          <span className="bg-gradient-to-r from-[#FFD04D] via-[#FFA64D] to-[#FF8FAB] bg-clip-text text-transparent">
            📚 欢迎来到 AI 读书吧！
          </span>
        </h1>
        <p className="text-text-mid text-xl tracking-wide">
          让AI陪伴孩子快乐阅读，每天进步一点点 ✨
        </p>
      </div>

      {/* ── 语音搜索 ── */}
      <Link
        href="/search"
        className="group flex items-center gap-4 bg-bg-card border-2 border-[rgba(255,139,107,.18)] rounded-full py-4 px-10 mb-8 cursor-pointer transition-all min-w-[600px] hover:border-blue-1 hover:shadow-glow shrink-0"
      >
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] flex items-center justify-center shrink-0 shadow-[0_4px_16px_rgba(90,160,255,.4)] group-hover:scale-110 transition-transform">
          <Mic size={26} className="text-white" />
        </div>
        <span className="text-text-mid text-lg flex-1">
          点击说话，说出你想读的书
        </span>
        <ChevronRight size={24} className="text-text-dim" />
      </Link>

      {/* ── 功能卡片 2×2 ── */}
      <div className="grid grid-cols-2 gap-6 mb-8 w-full max-w-[1400px] shrink-0">
        {features.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            className="group relative bg-bg-card border-[1.5px] border-[rgba(180,140,100,.1)] rounded-[22px] p-6 flex items-center gap-6 cursor-pointer transition-all hover:-translate-y-1 hover:border-[rgba(255,139,107,.35)] overflow-hidden"
          >
            {/* 装饰色块 */}
            <div
              className={`absolute -right-5 -top-5 w-28 h-28 rounded-full bg-gradient-to-br ${f.gradient} opacity-10 blur-2xl group-hover:opacity-25 transition-opacity`}
            />
            {/* Emoji 图标 */}
            <div
              className={`w-[88px] h-[88px] rounded-[20px] bg-gradient-to-br ${f.gradient} flex items-center justify-center text-[38px] shrink-0`}
              style={{ boxShadow: `0 8px 24px ${f.glow}` }}
            >
              {f.emoji}
            </div>
            {/* 文案 */}
            <div className="flex-1 min-w-0 relative z-10">
              <h3 className="text-2xl font-bold text-text-bright mb-1">
                {f.title}
              </h3>
              <p className="text-base text-text-dim">{f.desc}</p>
            </div>
            <ChevronRight
              size={26}
              className="text-text-dim group-hover:text-[#FF8B6B] transition-colors shrink-0"
            />
          </Link>
        ))}
      </div>

      {/* ── 快捷入口 ── */}
      <div className="flex gap-5 shrink-0">
        {quickBtns.map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className="flex flex-col items-center gap-1.5 py-4 px-8 rounded-[18px] bg-bg-card border-[1.5px] border-[rgba(180,140,100,.1)] cursor-pointer transition-all hover:-translate-y-1 hover:border-[rgba(255,139,107,.3)]"
          >
            <span className="text-3xl">{q.emoji}</span>
            <span className="text-base text-text-mid font-semibold">
              {q.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
