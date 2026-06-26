'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  X, ChevronLeft, ChevronRight, Play, Pause, Square, Volume2, Award, Bot,
} from 'lucide-react';
import { getBookById } from '@/data/books';
import { useToast } from '@/components/ui/Toast';

const SPEEDS = [0.8, 1.0, 1.2, 1.5];

function getChineseVoice(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null;
  const voices = speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.startsWith('zh') && /female|ting|xiaoxiao/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith('zh-CN')) ||
    voices.find((v) => v.lang.startsWith('zh')) ||
    null
  );
}

export default function BookReaderPage() {
  const params = useParams();
  const bookId = params.bookId as string;
  const book = getBookById(bookId);
  const { showToast } = useToast();

  const [pageIdx, setPageIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [elapsed, setElapsed] = useState(0);
  const [showAI, setShowAI] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [bookHeight, setBookHeight] = useState(400);
  const [pageW, setPageW] = useState(380);

  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const charTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 动态计算书本尺寸（适配不同屏幕）
  useEffect(() => {
    const calc = () => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      // 书本高度 = 可视高度 - 顶栏(48) - 控制栏(72) - 间距(50)
      setBookHeight(Math.max(380, Math.min(720, vh - 110)));
      // 页面宽度 = 可视宽度的24%，最大460
      setPageW(Math.min(460, Math.max(320, vw * 0.24)));
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  // 加载语音列表
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return;
    const load = () => { voiceRef.current = getChineseVoice(); };
    load();
    speechSynthesis.addEventListener('voiceschanged', load);
    return () => speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);

  /* 当前页文本 */
  const currentPage = book?.pages[pageIdx];
  const leftPlain = (currentPage?.left ?? '').replace(/\n/g, '');
  const rightPlain = (currentPage?.right ?? '').replace(/\n/g, '');
  const fullText = (currentPage?.left ?? '') + (currentPage?.right ?? '');
  const plainText = fullText.replace(/\n/g, '');
  const totalChars = plainText.length;

  /* Web Speech API 朗读 */
  const speakText = useCallback(() => {
    if (typeof speechSynthesis === 'undefined') return null;
    speechSynthesis.cancel();

    const utt = new SpeechSynthesisUtterance(plainText);
    utt.lang = 'zh-CN';
    utt.rate = speed;
    utt.pitch = 1.0;
    utt.volume = 1.0;
    if (voiceRef.current) utt.voice = voiceRef.current;

    // 定时器驱动逐字高亮
    const estimatedMs = (plainText.length / (4.5 * speed)) * 1000;
    const charInterval = estimatedMs / plainText.length;
    let idx = 0;
    const timer = setInterval(() => {
      idx++;
      if (idx >= plainText.length) {
        clearInterval(timer);
        setPlaying(false);
        setCharIdx(-1);
        return;
      }
      setCharIdx(idx);
    }, charInterval);

    utt.onend = () => { clearInterval(timer); setPlaying(false); setCharIdx(-1); };
    utt.onerror = () => { clearInterval(timer); setPlaying(false); setCharIdx(-1); };

    speechSynthesis.speak(utt);
    return timer;
  }, [plainText, speed]);

  /* 播放 / 暂停 */
  const togglePlay = useCallback(() => {
    if (playing) {
      speechSynthesis.cancel();
      setPlaying(false);
      if (charTimerRef.current) clearInterval(charTimerRef.current);
    } else {
      setCharIdx(0);
      setPlaying(true);
      setElapsed(0);
      charTimerRef.current = speakText();
    }
  }, [playing, speakText]);

  /* 停止 */
  const stopPlay = useCallback(() => {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    setPlaying(false);
    setCharIdx(-1);
    setElapsed(0);
    if (charTimerRef.current) clearInterval(charTimerRef.current);
  }, []);

  /* 计时器 */
  useEffect(() => {
    if (playing) {
      elapsedRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    }
    return () => { if (elapsedRef.current) clearInterval(elapsedRef.current); };
  }, [playing]);

  /* 翻页 */
  const prevPage = useCallback(() => {
    stopPlay();
    if (pageIdx > 0) setPageIdx(pageIdx - 1);
  }, [pageIdx, stopPlay]);

  const nextPage = useCallback(() => {
    stopPlay();
    if (book && pageIdx < book.pages.length - 1) setPageIdx(pageIdx + 1);
  }, [pageIdx, book, stopPlay]);

  /* 键盘 */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prevPage();
      else if (e.key === 'ArrowRight') nextPage();
      else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [prevPage, nextPage, togglePlay]);

  useEffect(() => { return () => { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); }; }, []);

  /* AI问答 */
  const askAI = useCallback(async () => {
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiAnswer('');
    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookContent: fullText,
          question: aiQuestion,
          readProgress: book ? ((pageIdx + 1) / book.pages.length) * 100 : 50,
        }),
      });
      const reader = resp.body?.getReader();
      const dec = new TextDecoder();
      let ans = '';
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          for (const line of dec.decode(value).split('\n')) {
            if (line.startsWith('data: ') && line !== 'data: [DONE]') {
              try { const d = JSON.parse(line.slice(6)); if (d.content) { ans += d.content; setAiAnswer(ans); } } catch {}
            }
          }
        }
      }
    } catch {
      setAiAnswer('抱歉，AI暂时无法回答，请稍后再试 😅');
    } finally { setAiLoading(false); }
  }, [aiQuestion, fullText, pageIdx, book]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const progress = totalChars > 0 ? ((charIdx + 1) / totalChars) * 100 : 0;

  /* 渲染字符 */
  const renderChars = (text: string, offset: number) => {
    const chars = text.split('');
    let vi = offset;
    return chars.map((ch, i) => {
      if (ch === '\n') return <br key={`br-${i}`} />;
      const gi = vi++;
      const isCurrent = gi === charIdx;
      const isRead = gi < charIdx && charIdx >= 0;
      return (
        <span key={i} className={`transition-all duration-100 inline-block ${
          isCurrent ? 'text-[#d84020] font-bold bg-[rgba(255,160,60,.35)] scale-[1.15] rounded px-[1px]' :
          isRead ? 'text-[#8a7050]' : 'text-[#3a2810]'
        }`}>{ch}</span>
      );
    });
  };

  if (!book) {
    return (
      <div className="fixed inset-0 z-50 bg-[rgba(60,45,30,.95)] flex items-center justify-center gap-4">
        <div className="text-text-mid text-lg">未找到书目 😔</div>
        <Link href="/reading" className="text-blue-1 underline text-lg">返回读书吧</Link>
      </div>
    );
  }

  const bookW = pageW * 2 + 18;

  return (
    <div ref={containerRef} className="fixed inset-0 z-50 bg-[rgba(60,45,30,.95)] flex flex-col overflow-hidden">

      {/* ═══ 顶部栏 ═══ */}
      <div className="shrink-0 flex items-center justify-between px-6 py-2.5 bg-[rgba(60,45,30,.9)] border-b border-[rgba(180,140,100,.15)]">
        <Link href="/reading" className="flex items-center gap-2 text-text-mid hover:text-text-bright transition-colors">
          <ChevronLeft size={20} />
          <span className="text-base font-semibold">返回</span>
        </Link>
        <div className="text-center">
          <span className="text-lg font-bold text-text-bright">{book.icon} {book.title}</span>
          <span className="text-sm text-text-dim ml-3">第 {pageIdx + 1}/{book.pages.length} 页</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAI(!showAI)} className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${showAI ? 'bg-[#A78BFA] border-[#A78BFA] text-white' : 'bg-[rgba(30,60,120,.5)] border-[rgba(90,160,255,.3)] text-text-mid hover:text-text-bright'}`}>
            <Bot size={17} />
          </button>
          <Link href="/reading" className="w-9 h-9 rounded-full bg-[rgba(180,140,100,.2)] border border-[rgba(180,140,100,.2)] flex items-center justify-center text-text-mid hover:text-text-bright transition-all">
            <X size={17} />
          </Link>
        </div>
      </div>

      {/* ═══ 主体：书本 + AI ═══ */}
      <div className="flex-1 flex items-center justify-center min-h-0 relative px-6 py-3 gap-4">

        {/* 翻页左 */}
        <button onClick={prevPage} disabled={pageIdx === 0} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-[rgba(180,140,100,.3)] border border-[rgba(180,140,100,.25)] flex items-center justify-center text-text-mid hover:text-white hover:border-blue-1 transition-all cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed">
          <ChevronLeft size={24} />
        </button>

        {/* 3D书本 */}
        <div className={`flex shrink-0 transition-all duration-300 ${showAI ? 'translate-x-[-80px]' : ''}`} style={{ perspective: '1400px' }}>
          {/* 左页 */}
          <div className="rounded-l-xl rounded-r-[3px] relative overflow-hidden" style={{ width: pageW, height: bookHeight, background: 'linear-gradient(135deg, #fdf6e3, #f5ead0)', boxShadow: 'inset -6px 0 16px rgba(0,0,0,.08), -3px 3px 16px rgba(0,0,0,.25)' }}>
            <div className="absolute inset-0 pointer-events-none opacity-[0.035]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 26px, #8b7355 26px, #8b7355 27px)' }} />
            <div className="absolute bottom-2 left-0 right-0 text-center text-sm text-[#b0a080]">{pageIdx * 2 + 1}</div>
            <div className="relative z-10 h-full overflow-y-auto p-6 pt-5 text-[18px] leading-[34px] tracking-[1px]" style={{ fontFamily: "'KaiTi','STKaiti','FangSong',serif" }}>
              {currentPage && renderChars(currentPage.left, 0)}
            </div>
          </div>
          {/* 书脊 */}
          <div className="w-[18px] shrink-0" style={{ background: 'linear-gradient(90deg, #8b6914, #c4a44a 40%, #d4b85a 60%, #8b6914)', boxShadow: '0 0 10px rgba(0,0,0,.35)' }} />
          {/* 右页 */}
          <div className="rounded-r-xl rounded-l-[3px] relative overflow-hidden" style={{ width: pageW, height: bookHeight, background: 'linear-gradient(225deg, #fdf6e3, #f5ead0)', boxShadow: 'inset 6px 0 16px rgba(0,0,0,.08), 3px 3px 16px rgba(0,0,0,.25)' }}>
            <div className="absolute inset-0 pointer-events-none opacity-[0.035]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 26px, #8b7355 26px, #8b7355 27px)' }} />
            <div className="absolute bottom-2 left-0 right-0 text-center text-sm text-[#b0a080]">{pageIdx * 2 + 2}</div>
            <div className="relative z-10 h-full overflow-y-auto p-6 pt-5 text-[18px] leading-[34px] tracking-[1px]" style={{ fontFamily: "'KaiTi','STKaiti','FangSong',serif" }}>
              {currentPage && renderChars(currentPage.right, leftPlain.length)}
            </div>
          </div>
        </div>

        {/* AI助手面板 */}
        {showAI && (
          <div className="w-[340px] shrink-0 flex flex-col bg-bg-card border-[1.5px] border-[rgba(167,139,250,.25)] rounded-2xl p-3 gap-2.5" style={{ height: bookHeight }}>
            <div className="text-base font-bold text-purple-1 flex items-center gap-1.5"><Bot size={15} /> 书小伴 · AI助手</div>
            <div className="flex-1 overflow-y-auto bg-[rgba(60,45,30,.3)] rounded-xl p-3 text-sm text-text-mid leading-relaxed min-h-0">
              {aiAnswer || <div className="text-text-dim text-center mt-6 text-xs">💬 问我关于这本书的任何问题</div>}
              {aiLoading && <div className="text-purple-1 text-xs mt-2 animate-pulse">✨ 思考中...</div>}
            </div>
            <div className="flex gap-1.5 shrink-0">
              <input value={aiQuestion} onChange={(e) => setAiQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askAI()} placeholder="问点什么…" className="flex-1 bg-[rgba(60,45,30,.4)] border border-[rgba(180,140,100,.2)] rounded-xl px-2.5 py-1.5 text-xs text-text-bright placeholder:text-text-dim outline-none focus:border-blue-1 min-w-0" />
              <button onClick={askAI} disabled={aiLoading || !aiQuestion.trim()} className="bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] text-white rounded-xl px-2.5 py-1.5 text-xs font-bold cursor-pointer border-none hover:scale-105 active:scale-95 transition-all disabled:opacity-40 shrink-0">问</button>
            </div>
          </div>
        )}

        {/* 翻页右 */}
        <button onClick={nextPage} disabled={book ? pageIdx >= book.pages.length - 1 : true} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-[rgba(180,140,100,.3)] border border-[rgba(180,140,100,.25)] flex items-center justify-center text-text-mid hover:text-white hover:border-blue-1 transition-all cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed">
          <ChevronRight size={24} />
        </button>
      </div>

      {/* ═══ 底部控制栏（始终可见） ═══ */}
      <div className="shrink-0 mx-8 mb-3 bg-[rgba(60,45,30,.95)] border-[1.5px] border-[rgba(180,140,100,.2)] rounded-2xl px-5 py-2.5 flex items-center gap-4 shadow-[0_-4px_20px_rgba(0,20,60,.3)]">
        {/* 状态 */}
        <div className="flex items-center gap-1.5 text-text-mid shrink-0 min-w-[60px]">
          <Volume2 size={18} className={playing ? 'text-green-1 animate-pulse' : ''} />
          <span className="text-sm font-semibold">{playing ? '朗读中' : '就绪'}</span>
        </div>

        {/* ▶ 播放按钮 — 大而醒目 */}
        <button
          onClick={togglePlay}
          className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] flex items-center justify-center text-white cursor-pointer transition-all hover:scale-110 active:scale-95 shrink-0 border-none shadow-[0_4px_20px_rgba(90,160,255,.4)]"
          title={playing ? '暂停' : '播放朗读'}
        >
          {playing ? <Pause size={26} /> : <Play size={28} className="ml-1" />}
        </button>

        {/* ■ 停止 */}
        <button onClick={stopPlay} className="w-8 h-8 rounded-full bg-[rgba(180,140,100,.1)] border border-[rgba(180,140,100,.15)] flex items-center justify-center text-text-mid hover:text-white cursor-pointer transition-all shrink-0" title="停止">
          <Square size={12} />
        </button>

        {/* 进度条 */}
        <div className="flex-1 h-[7px] bg-[rgba(180,140,100,.1)] rounded-full overflow-hidden cursor-pointer min-w-[100px]" onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          setCharIdx(Math.floor(ratio * totalChars));
        }}>
          <div className="h-full bg-gradient-to-r from-[#FF8B6B] to-[#A78BFA] rounded-full transition-all duration-150" style={{ width: `${Math.max(0, progress)}%` }} />
        </div>

        {/* 时间 */}
        <span className="text-sm text-text-dim tabular-nums font-semibold shrink-0 w-14 text-center">{fmt(elapsed)}</span>

        {/* 速度 */}
        <div className="flex gap-0.5 shrink-0">
          {SPEEDS.map((s) => (
            <button key={s} onClick={() => setSpeed(s)} className={`text-sm font-bold py-1.5 px-3 rounded-lg cursor-pointer transition-all border-none ${speed === s ? 'bg-[#FF8B6B] text-white' : 'bg-[rgba(180,140,100,.08)] text-text-dim hover:text-text-bright'}`}>
              {s}x
            </button>
          ))}
        </div>

        {/* 评分 */}
        <button onClick={() => showToast('朗读评分功能开发中 🎯')} className="flex items-center gap-1 text-gold-1 text-sm font-bold cursor-pointer hover:scale-105 transition-transform bg-transparent border-none shrink-0">
          <Award size={16} />
          <span>评分</span>
        </button>
      </div>
    </div>
  );
}
