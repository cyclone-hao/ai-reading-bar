'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, X } from 'lucide-react';
import { poems, getGradeNames, type Poem } from '@/data/poems';
import { Card3D } from '@/components/ui/Card3D';
import { Button3D } from '@/components/ui/Button3D';
import { useToast } from '@/components/ui/Toast';

export default function PoetryPage() {
  const grades = getGradeNames();
  const [activeGrade, setActiveGrade] = useState(grades[0]);
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(null);
  const { showToast } = useToast();

  const poemList = poems[activeGrade] ?? [];

  return (
    <div className="h-full flex px-8 py-5 relative">
      {/* ── 左侧年级列表 ── */}
      <div className="w-[280px] shrink-0 flex flex-col gap-2.5 overflow-y-auto pr-1">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-text-mid hover:text-blue-1 transition-colors text-base font-semibold mb-2"
        >
          <ArrowLeft size={18} />
          <span>返回首页</span>
        </Link>
        <h2 className="text-xl font-black text-text-bright mb-1">🎋 必背古诗</h2>
        {grades.map((g) => (
          <Card3D
            key={g}
            selected={activeGrade === g}
            onClick={() => setActiveGrade(g)}
            className="py-3 px-4"
          >
            <div className="text-base font-bold text-text-bright">{g}</div>
            <div className="text-sm text-text-dim mt-0.5">
              {poems[g]?.length ?? 0} 首古诗
            </div>
          </Card3D>
        ))}
      </div>

      {/* ── 右侧诗词卡片网格 ── */}
      <div className="flex-1 overflow-y-auto pl-5">
        <div className="grid grid-cols-4 gap-4">
          {poemList.map((poem) => (
            <Card3D
              key={poem.id}
              onClick={() => setSelectedPoem(poem)}
              className="flex flex-col gap-2 p-5 group"
            >
              <h3 className="text-xl font-bold text-text-bright">
                {poem.title}
              </h3>
              <div className="text-sm text-text-dim">
                [{poem.dynasty}] {poem.author}
              </div>
              <p className="text-base text-text-mid leading-relaxed mt-1 line-clamp-2 font-[var(--font-kai)]">
                {poem.preview}
              </p>
              <div className="mt-auto pt-2 text-sm text-[#FF8B6B] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                点击查看详情 →
              </div>
            </Card3D>
          ))}
        </div>
      </div>

      {/* ── 诗词详情浮层 ── */}
      {selectedPoem && (
        <div className="absolute inset-0 z-40 bg-[rgba(60,45,30,.85)] flex items-center justify-center">
          <div className="bg-bg-card border-[1.5px] border-[rgba(180,140,100,.2)] rounded-[26px] p-8 w-[800px] max-h-[90%] overflow-y-auto relative">
            {/* 关闭 */}
            <button
              onClick={() => setSelectedPoem(null)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[rgba(180,140,100,.1)] border-[1.5px] border-[rgba(180,140,100,.2)] flex items-center justify-center text-text-mid hover:text-text-bright cursor-pointer transition-all"
            >
              <X size={16} />
            </button>

            {/* 标题 */}
            <div className="text-center mb-6">
              <h2 className="text-4xl font-black text-text-bright mb-2">
                {selectedPoem.title}
              </h2>
              <div className="text-base text-text-mid">
                [{selectedPoem.dynasty}] {selectedPoem.author}
              </div>
              <div className="text-sm text-text-dim mt-1.5 italic tracking-wider">
                {selectedPoem.pinyin}
              </div>
            </div>

            {/* 正文 */}
            <div className="bg-[rgba(255,248,230,.5)] rounded-[18px] p-8 mb-6">
              <div className="text-center text-2xl leading-[2.2] text-text-bright font-[var(--font-kai)] whitespace-pre-line">
                {selectedPoem.content}
              </div>
            </div>

            {/* 译文 */}
            {selectedPoem.translation && (
              <div className="bg-[rgba(255,240,230,.5)] rounded-[14px] p-5 mb-6">
                <h4 className="text-base font-bold text-gold-1 mb-2">📝 译文</h4>
                <p className="text-base text-text-mid leading-relaxed">
                  {selectedPoem.translation}
                </p>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="flex items-center justify-center gap-4">
              <Button3D
                variant="primary"
                onClick={() => showToast('朗读功能开发中 🔊')}
              >
                🔊 朗读
              </Button3D>
              <Button3D
                variant="gold"
                onClick={() => showToast('跟读评分功能开发中 🎯')}
              >
                🎯 跟读评分
              </Button3D>
              <Button3D variant="ghost" onClick={() => setSelectedPoem(null)}>
                ← 返回诗词列表
              </Button3D>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
