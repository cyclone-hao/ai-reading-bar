'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mic } from 'lucide-react';
import { Card3D } from '@/components/ui/Card3D';
import { Button3D } from '@/components/ui/Button3D';
import { useToast } from '@/components/ui/Toast';

/* ── 声音选项 ── */
const voices = [
  {
    id: 'sister',
    emoji: '👧',
    name: '温柔姐姐音',
    desc: '温暖亲切，适合睡前故事',
    tag: '推荐',
    tagColor: 'bg-green-1 text-[#0a2a18]',
  },
  {
    id: 'grandpa',
    emoji: '👴',
    name: '爷爷讲故事音',
    desc: '慈祥缓慢，充满智慧',
    tag: '经典',
    tagColor: 'bg-gold-1 text-[#2a1800]',
  },
  {
    id: 'friend',
    emoji: '🐸',
    name: '小朋友同伴音',
    desc: '活泼有趣，像小伙伴一起读',
    tag: '趣味',
    tagColor: 'bg-pink-1 text-white',
  },
];

export default function VoicePage() {
  const [selectedVoice, setSelectedVoice] = useState('sister');
  const [recording, setRecording] = useState(false);
  const { showToast } = useToast();

  return (
    <div className="h-full flex flex-col px-10 py-5">
      {/* ── 顶栏 ── */}
      <div className="flex items-center gap-4 mb-5 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-text-mid hover:text-blue-1 transition-colors text-base font-semibold"
        >
          <ArrowLeft size={20} />
          <span>返回首页</span>
        </Link>
        <h1 className="text-3xl font-black text-text-bright">🎙️ AI智能伴读</h1>
      </div>

      {/* ── 主内容 ── */}
      <div className="flex-1 flex gap-6 min-h-0">
        {/* 左侧：声音选择 */}
        <div className="w-[500px] shrink-0 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-text-mid">选择伴读声音</h3>

          {voices.map((v) => (
            <Card3D
              key={v.id}
              selected={selectedVoice === v.id}
              onClick={() => setSelectedVoice(v.id)}
              className="flex items-center gap-4 p-4"
            >
              <div className="w-16 h-16 rounded-[14px] bg-gradient-to-br from-[#FF8B6B]/20 to-[#A78BFA]/20 flex items-center justify-center text-4xl shrink-0">
                {v.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-lg font-bold text-text-bright">
                    {v.name}
                  </span>
                  <span
                    className={`text-xs font-bold py-0.5 px-2.5 rounded-full ${v.tagColor}`}
                  >
                    {v.tag}
                  </span>
                </div>
                <p className="text-sm text-text-dim">{v.desc}</p>
              </div>
              {selectedVoice === v.id && (
                <div className="w-6 h-6 rounded-full bg-green-1 flex items-center justify-center shrink-0">
                  <span className="text-[#0a2a18] text-xs font-bold">✓</span>
                </div>
              )}
            </Card3D>
          ))}

          {/* 录制家人声音 */}
          <div className="mt-auto pt-4 border-t-[1.5px] border-[rgba(180,140,100,.1)]">
            <h3 className="text-lg font-bold text-text-mid mb-3">
              录制专属声音
            </h3>
            <Card3D
              onClick={() => {
                setRecording(!recording);
                if (!recording) showToast('录制已开始，请朗读屏幕上的文字 🎙️');
                else showToast('录制已保存 ✅');
              }}
              className="flex items-center gap-4 p-4"
            >
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 transition-all ${
                  recording
                    ? 'bg-gradient-to-br from-pink-1 to-[#e04060] animate-pulse shadow-[0_0_20px_rgba(255,100,140,.4)]'
                    : 'bg-gradient-to-br from-blue-1 to-purple-2 shadow-[0_4px_16px_rgba(90,160,255,.35)]'
                }`}
              >
                <Mic size={24} className="text-white" />
              </div>
              <div className="flex-1">
                <div className="text-base font-bold text-text-bright">
                  {recording ? '录制中… 再次点击停止' : '点击开始录制爸爸/妈妈的声音'}
                </div>
                <p className="text-sm text-text-dim mt-0.5">
                  录制后可用家人声音为孩子伴读
                </p>
              </div>
            </Card3D>
          </div>
        </div>

        {/* 右侧：预览 */}
        <div className="flex-1 bg-bg-card border-[1.5px] border-[rgba(180,140,100,.1)] rounded-[22px] p-7 flex flex-col overflow-y-auto">
          <h3 className="text-xl font-bold text-text-bright mb-4">📖 伴读预览</h3>

          {/* 当前书目 */}
          <div className="bg-[rgba(255,240,230,.5)] rounded-[16px] p-5 mb-5">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">🐟</span>
              <div>
                <div className="text-lg font-bold text-text-bright">
                  《小鲤鱼跳龙门》
                </div>
                <div className="text-sm text-text-dim">金近 · 童话</div>
              </div>
            </div>
            <div className="bg-[rgba(255,248,230,.5)] rounded-[12px] p-4 text-base text-text-mid leading-relaxed font-[var(--font-kai)]">
              清澈的小河里，住着一群快活的小鲤鱼。他们每天在水草间嬉戏，过着无忧无虑的日子。小鲤鱼小红有一个梦想——跳过那道神秘的龙门！
            </div>
          </div>

          {/* 声音信息 */}
          <div className="flex items-center gap-3 mb-5 bg-[rgba(255,240,230,.3)] rounded-[12px] p-4">
            <span className="text-2xl">
              {voices.find((v) => v.id === selectedVoice)?.emoji}
            </span>
            <div>
              <div className="text-base font-bold text-text-bright">
                当前声音：
                {voices.find((v) => v.id === selectedVoice)?.name}
              </div>
              <div className="text-sm text-text-dim">
                AI将使用此声音为孩子朗读
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex items-center gap-4 mt-auto">
            <Link href="/reading">
              <Button3D variant="primary" className="text-base py-3 px-8">
                📖 打开书本伴读
              </Button3D>
            </Link>
            <Button3D
              variant="gold"
              onClick={() => showToast('跟读评分功能开发中 🎯')}
            >
              🎯 跟读评分
            </Button3D>
          </div>
        </div>
      </div>
    </div>
  );
}
