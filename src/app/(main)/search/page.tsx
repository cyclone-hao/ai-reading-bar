'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mic, Keyboard, Search } from 'lucide-react';
import { Card3D } from '@/components/ui/Card3D';
import { Button3D } from '@/components/ui/Button3D';
import { useToast } from '@/components/ui/Toast';

/* ── 热门标签 ── */
const hotTags = [
  '低年级推荐',
  '动物故事',
  '月亮古诗',
  '名著导读',
  '科普类读物',
];

/* ── 示例搜索结果 ── */
const sampleResults = [
  {
    emoji: '🐟',
    title: '《小鲤鱼跳龙门》',
    author: '金近',
    type: '童话',
    typeBg: 'bg-blue-1/20 text-blue-1',
    href: '/reading',
  },
  {
    emoji: '🦋',
    title: '《一只想飞的猫》',
    author: '陈伯吹',
    type: '童话',
    typeBg: 'bg-purple-1/20 text-purple-1',
    href: '/reading',
  },
  {
    emoji: '🎋',
    title: '《静夜思》',
    author: '李白',
    type: '古诗',
    typeBg: 'bg-green-1/20 text-green-1',
    href: '/poetry',
  },
  {
    emoji: '🐒',
    title: '《西游记》',
    author: '吴承恩',
    type: '名著',
    typeBg: 'bg-orange-1/20 text-orange-1',
    href: '/reading',
  },
  {
    emoji: '🌾',
    title: '《稻草人》',
    author: '叶圣陶',
    type: '童话',
    typeBg: 'bg-blue-1/20 text-blue-1',
    href: '/reading',
  },
  {
    emoji: '🦁',
    title: '《狮子王的故事》',
    author: '改编',
    type: '寓言',
    typeBg: 'bg-pink-1/20 text-pink-1',
    href: '/reading',
  },
];

export default function SearchPage() {
  const [voiceMode, setVoiceMode] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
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
        <h1 className="text-3xl font-black text-text-bright">🔍 智能检索</h1>
      </div>

      {/* ── 语音搜索区域 ── */}
      <div className="flex items-center gap-5 mb-6 shrink-0">
        {/* 麦克风按钮 */}
        <button
          onClick={() =>
            showToast(voiceMode ? '语音搜索开发中，请先使用文字搜索 🎙️' : '已切换到语音模式')
          }
          className={`w-[84px] h-[84px] rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-all border-none
            ${
              voiceMode
                ? 'bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] shadow-[0_6px_24px_rgba(255,139,107,.4)] hover:scale-110'
                : 'bg-bg-card border-[1.5px] border-[rgba(180,140,100,.2)] hover:border-[#FF8B6B]'
            }`}
        >
          <Mic size={36} className="text-white" />
        </button>

        {/* 搜索提示 / 输入框 */}
        <div className="flex-1">
          {voiceMode ? (
            <div className="bg-bg-card border-[1.5px] border-[rgba(180,140,100,.15)] rounded-[18px] py-5 px-7">
              <span className="text-text-mid text-lg">
                说：&ldquo;我想找低年级动物故事书&rdquo;
              </span>
            </div>
          ) : (
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim"
              />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="输入书名、作者或关键词…"
                className="w-full bg-bg-card border-[1.5px] border-[rgba(180,140,100,.15)] rounded-[18px] py-5 pl-12 pr-4 text-text-bright text-lg placeholder:text-text-dim focus:border-[#FF8B6B] focus:outline-none transition-all"
              />
            </div>
          )}
        </div>

        {/* 模式切换 */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setVoiceMode(true)}
            className={`flex items-center gap-1.5 rounded-[14px] py-2.5 px-4 text-sm font-bold cursor-pointer transition-all border-none
              ${
                voiceMode
                  ? 'bg-[#FF8B6B] text-white'
                  : 'bg-bg-card text-text-dim border-[1.5px] border-[rgba(180,140,100,.15)] hover:text-text-bright'
              }`}
          >
            <Mic size={14} />
            语音
          </button>
          <button
            onClick={() => setVoiceMode(false)}
            className={`flex items-center gap-1.5 rounded-[14px] py-2.5 px-4 text-sm font-bold cursor-pointer transition-all border-none
              ${
                !voiceMode
                  ? 'bg-[#FF8B6B] text-white'
                  : 'bg-bg-card text-text-dim border-[1.5px] border-[rgba(180,140,100,.15)] hover:text-text-bright'
              }`}
          >
            <Keyboard size={14} />
            文字
          </button>
        </div>
      </div>

      {/* ── 热门标签 ── */}
      <div className="flex items-center gap-3 mb-5 shrink-0">
        <span className="text-sm text-text-dim font-semibold">🔥 热门：</span>
        {hotTags.map((tag) => (
          <button
            key={tag}
            onClick={() => {
              setActiveTag(tag);
              showToast(`正在搜索：${tag}`);
            }}
            className={`rounded-full py-2 px-5 text-sm font-bold cursor-pointer transition-all border-none
              ${
                activeTag === tag
                  ? 'bg-[#FF8B6B] text-white'
                  : 'bg-bg-card text-text-mid border-[1.5px] border-[rgba(180,140,100,.12)] hover:border-[rgba(180,140,100,.3)]'
              }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* ── 搜索结果网格 ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-5">
          {sampleResults.map((r, i) => (
            <Link key={i} href={r.href}>
              <Card3D className="flex items-center gap-5 p-5 group cursor-pointer">
                <span className="text-5xl shrink-0">{r.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-xl font-bold text-text-bright truncate">
                    {r.title}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-text-dim">{r.author}</span>
                    <span
                      className={`text-xs font-bold py-0.5 px-2.5 rounded-full ${r.typeBg}`}
                    >
                      {r.type}
                    </span>
                  </div>
                </div>
              </Card3D>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
