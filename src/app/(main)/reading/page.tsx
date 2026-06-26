'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { books, type Book } from '@/data/books';
import { Button3D } from '@/components/ui/Button3D';
import { Card3D } from '@/components/ui/Card3D';
import { useToast } from '@/components/ui/Toast';

/* ── 年级标签 ── */
const gradeTabs: { key: keyof typeof books; label: string }[] = [
  { key: 'low', label: '低年级' },
  { key: 'mid', label: '中年级' },
  { key: 'high', label: '高年级' },
];

export default function ReadingPage() {
  const [activeGrade, setActiveGrade] = useState<keyof typeof books>('low');
  const [selectedBook, setSelectedBook] = useState<Book>(books.low[0]);
  const { showToast } = useToast();

  const bookList = books[activeGrade];

  const handleGradeChange = (key: keyof typeof books) => {
    setActiveGrade(key);
    setSelectedBook(books[key][0]);
  };

  return (
    <div className="h-full flex flex-col px-8 py-5">
      {/* ── 顶栏 ── */}
      <div className="flex items-center gap-4 mb-4 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-text-mid hover:text-blue-1 transition-colors text-base font-semibold"
        >
          <ArrowLeft size={20} />
          <span>返回</span>
        </Link>
        <h1 className="text-3xl font-black text-text-bright">📖 快乐读书吧</h1>

        {/* 年级 Tabs */}
        <div className="flex gap-2 ml-auto">
          {gradeTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleGradeChange(tab.key)}
              className={`rounded-[20px] py-2.5 px-6 text-base font-bold cursor-pointer transition-all border-none relative overflow-hidden
                ${
                  activeGrade === tab.key
                    ? 'bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] text-white shadow-[0_4px_16px_rgba(255,139,107,.35)]'
                    : 'bg-bg-card text-text-mid hover:text-text-bright border-[1.5px] border-[rgba(180,140,100,.15)]'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── 主内容区 ── */}
      <div className="flex-1 flex gap-5 min-h-0">
        {/* 左侧书目列表 */}
        <div className="w-[340px] shrink-0 flex flex-col gap-3 overflow-y-auto pr-1">
          {bookList.map((book) => (
            <Card3D
              key={book.id}
              selected={selectedBook.id === book.id}
              onClick={() => setSelectedBook(book)}
              className="flex items-center gap-3.5 p-4"
            >
              <span className="text-5xl shrink-0">{book.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="text-lg font-bold text-text-bright truncate">
                  {book.title}
                </div>
                <div className="text-sm text-text-dim mt-0.5">
                  {book.author} · {book.type}
                </div>
              </div>
              {selectedBook.id === book.id && (
                <ChevronRight size={16} className="text-blue-1 shrink-0" />
              )}
            </Card3D>
          ))}
        </div>

        {/* 右侧书目详情 */}
        <div className="flex-1 bg-bg-card border-[1.5px] border-[rgba(180,140,100,.1)] rounded-[22px] p-7 flex flex-col overflow-y-auto">
          <div className="flex items-start gap-6 mb-5">
            {/* 封面 Emoji */}
            <div className="w-[140px] h-[180px] rounded-[18px] bg-gradient-to-br from-[#FF8B6B]/20 to-[#A78BFA]/20 border-[1.5px] border-[rgba(180,140,100,.12)] flex items-center justify-center text-8xl shrink-0">
              {selectedBook.icon}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-3xl font-black text-text-bright mb-2">
                {selectedBook.title}
              </h2>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-base text-text-mid">
                  作者：{selectedBook.author}
                </span>
                <span className="text-xs bg-[#FF8B6B]/20 text-[#FF8B6B] rounded-full py-0.5 px-3 font-semibold">
                  {selectedBook.type}
                </span>
              </div>
              <p className="text-base text-text-mid leading-relaxed mb-4">
                {selectedBook.intro}
              </p>

              {/* 阅读小贴士 */}
              <div className="bg-[rgba(255,240,230,.5)] rounded-[14px] p-4">
                <h4 className="text-base font-bold text-gold-1 mb-2">
                  💡 阅读小贴士
                </h4>
                <ul className="space-y-1.5">
                  {selectedBook.tips.map((tip, i) => (
                    <li
                      key={i}
                      className="text-sm text-text-mid flex items-start gap-2"
                    >
                      <span className="text-green-1 mt-0.5">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex items-center gap-4 mt-auto pt-4">
            <Link href={`/reading/${selectedBook.id}`}>
              <Button3D variant="primary" className="text-base py-3 px-8">
                📖 翻开这本书
              </Button3D>
            </Link>
            <Link href="/voice">
              <Button3D variant="green" className="text-base py-3 px-8">
                🎙️ AI伴读
              </Button3D>
            </Link>
            <Button3D
              variant="ghost"
              className="text-base py-3 px-8"
              onClick={() => showToast('已分享链接给家长 📤')}
            >
              分享给家长
            </Button3D>
          </div>
        </div>
      </div>
    </div>
  );
}
