import { type ReactNode } from 'react';

interface Card3DProps {
  children: ReactNode;
  className?: string;
  selected?: boolean;
  onClick?: () => void;
}

export function Card3D({ children, className = '', selected = false, onClick }: Card3DProps) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white border-[1.5px] border-[rgba(180,140,100,.12)]
        rounded-[22px] p-5 transition-all duration-300
        shadow-[0_4px_20px_rgba(180,140,100,.1),0_2px_8px_rgba(0,0,0,.04)]
        relative overflow-hidden
        ${selected
          ? 'border-[#FF8B6B] bg-[rgba(255,139,107,.06)]'
          : 'hover:border-[rgba(255,139,107,.35)] hover:-translate-y-1'
        }
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {/* 顶部渐变线 */}
      <div
        className={`absolute top-0 left-0 right-0 h-[3px] rounded-t-[22px] bg-gradient-to-r from-[#FF8B6B] to-[#A78BFA] transition-opacity ${
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      />
      {children}
    </div>
  );
}
