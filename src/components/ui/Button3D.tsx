import { type ButtonHTMLAttributes, type ReactNode } from 'react';

interface Button3DProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'green' | 'gold' | 'ghost';
  children: ReactNode;
}

const variants = {
  primary:
    'bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] text-white shadow-[0_4px_16px_rgba(255,139,107,.25)] hover:shadow-[0_6px_24px_rgba(255,139,107,.35)]',
  green:
    'bg-gradient-to-br from-[#6DD4A1] to-[#4DC08A] text-[#1a3a28] shadow-[0_4px_16px_rgba(109,212,161,.25)]',
  gold:
    'bg-gradient-to-br from-[#FFD04D] to-[#FFA64D] text-[#3a2810] font-extrabold shadow-[0_4px_16px_rgba(255,208,77,.25)]',
  ghost:
    'bg-transparent border-[1.5px] border-[rgba(255,139,107,.3)] text-[#FF8B6B] hover:bg-[rgba(255,139,107,.08)] hover:border-[#FF8B6B]',
};

export function Button3D({ variant = 'primary', children, className = '', ...props }: Button3DProps) {
  return (
    <button
      className={`
        rounded-[28px] py-3 px-8 text-base font-bold cursor-pointer
        transition-all duration-200 border-none relative overflow-hidden
        hover:scale-105 active:scale-95
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {/* 光泽层 */}
      <span className="absolute inset-0 rounded-[28px] bg-gradient-to-b from-white/15 to-transparent pointer-events-none" />
      <span className="relative z-10">{children}</span>
    </button>
  );
}
