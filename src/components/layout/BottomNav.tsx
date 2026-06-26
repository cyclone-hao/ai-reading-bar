'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: '首页', emoji: '🏠' },
  { href: '/reading', label: '读书吧', emoji: '📖' },
  { href: '/poetry', label: '古诗', emoji: '🎋' },
  { href: '/game', label: '游戏', emoji: '🎮' },
  { href: '/voice', label: '伴读', emoji: '🎙️' },
  { href: '/search', label: '检索', emoji: '🔍' },
  { href: '/growth', label: '成长', emoji: '🌟' },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="relative z-30 bg-white/80 backdrop-blur-md border-t-2 border-[rgba(255,139,107,.12)] pt-3 pb-4 flex justify-center gap-2 shrink-0">
      {navItems.map((item) => {
        const isActive = pathname === item.href ||
          (item.href !== '/' && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`
              flex flex-col items-center gap-1.5 py-2.5 px-5 rounded-2xl
              cursor-pointer transition-all border-2 relative overflow-hidden
              ${isActive
                ? 'border-[rgba(255,139,107,.4)] bg-[rgba(255,139,107,.08)] -translate-y-1'
                : 'border-transparent hover:border-[rgba(255,139,107,.4)] hover:-translate-y-1'
              }
            `}
          >
            {/* 渐变背景 */}
            <div className={`absolute inset-0 rounded-2xl bg-gradient-to-b from-[rgba(255,180,140,.12)] to-transparent ${isActive ? 'opacity-100' : 'opacity-0 hover:opacity-100'} transition-opacity`} />
            <span className="text-3xl relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,.3)]">
              {item.emoji}
            </span>
            <span className={`text-base font-bold relative z-10 transition-colors ${isActive ? 'text-[#FF8B6B]' : 'text-text-dim'}`}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
