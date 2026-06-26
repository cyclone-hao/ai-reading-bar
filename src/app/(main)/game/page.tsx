'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, X, Sparkles } from 'lucide-react';
import { Button3D } from '@/components/ui/Button3D';
import { useToast } from '@/components/ui/Toast';

/* ── 猜谜题目 ── */
const guessQuestions = [
  {
    hint: '它生活在水里，身上有漂亮的鳞片，传说跳过龙门就能变成龙！',
    options: ['小鲤鱼', '小金鱼', '小蝌蚪', '小龙虾'],
    answer: 0,
  },
  {
    hint: '它是一只普通的猫，却有一个不普通的梦想——在天空中自由飞翔！',
    options: ['加菲猫', '想飞的猫', '黑猫警长', '机器猫'],
    answer: 1,
  },
  {
    hint: '他的身体是稻草做的，眼睛是纽扣，却有一颗最善良的心。',
    options: ['匹诺曹', '稻草人', '铁皮人', '雪人'],
    answer: 1,
  },
];

export default function GamePage() {
  const [pkOpen, setPkOpen] = useState(false);
  const [guessOpen, setGuessOpen] = useState(false);
  const { showToast } = useToast();

  /* PK 状态 */
  const [pkStarted, setPkStarted] = useState(false);
  const [pkPlayerScore, setPkPlayerScore] = useState(92);
  const [pkAiScore, setPkAiScore] = useState(88);

  /* 猜谜状态 */
  const [qIdx, setQIdx] = useState(0);
  const [guessScore, setGuessScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const currentQ = guessQuestions[qIdx];

  const handleGuess = useCallback(
    (idx: number) => {
      setSelectedOption(idx);
      if (idx === currentQ.answer) {
        setGuessScore((s) => s + 10);
        showToast('回答正确！🎉 +10分');
      } else {
        showToast(`答错了～正确答案是：${currentQ.options[currentQ.answer]}`);
      }
    },
    [currentQ, showToast],
  );

  const nextQuestion = useCallback(() => {
    setSelectedOption(null);
    if (qIdx < guessQuestions.length - 1) {
      setQIdx(qIdx + 1);
    } else {
      showToast(`游戏结束！最终得分：${guessScore} 🌟`);
      setQIdx(0);
      setGuessScore(0);
    }
  }, [qIdx, guessScore, showToast]);

  return (
    <div className="h-full flex flex-col px-10 py-5 relative">
      {/* ── 顶栏 ── */}
      <div className="flex items-center gap-4 mb-6 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-text-mid hover:text-blue-1 transition-colors text-base font-semibold"
        >
          <ArrowLeft size={20} />
          <span>返回首页</span>
        </Link>
        <h1 className="text-3xl font-black text-text-bright">🎮 趣味游戏</h1>
      </div>

      {/* ── 两大游戏卡片 ── */}
      <div className="flex-1 flex gap-6 items-center justify-center min-h-0">
        {/* 诵读PK */}
        <button
          onClick={() => setPkOpen(true)}
          className="group relative w-[540px] h-[400px] rounded-[28px] bg-gradient-to-br from-[#ff5070] via-pink-1 to-purple-1 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all hover:-translate-y-2 hover:shadow-[0_12px_40px_rgba(255,80,120,.35)] border-none overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,.25)] to-transparent" />
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-white/30 to-transparent" />
          <span className="text-8xl relative z-10 drop-shadow-lg group-hover:scale-110 transition-transform">
            🏆
          </span>
          <h3 className="text-3xl font-black text-white relative z-10">
            诵读PK
          </h3>
          <p className="text-base text-white/70 relative z-10">
            和AI比一比，看谁读得更好！
          </p>
          <div className="absolute bottom-5 right-5 text-sm text-white/50 font-semibold">
            点击开始 →
          </div>
        </button>

        {/* 我说你猜 */}
        <button
          onClick={() => setGuessOpen(true)}
          className="group relative w-[540px] h-[400px] rounded-[28px] bg-gradient-to-br from-gold-1 via-orange-1 to-[#e06020] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all hover:-translate-y-2 hover:shadow-[0_12px_40px_rgba(255,190,40,.35)] border-none overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,.2)] to-transparent" />
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-white/30 to-transparent" />
          <span className="text-8xl relative z-10 drop-shadow-lg group-hover:scale-110 transition-transform">
            🔮
          </span>
          <h3 className="text-3xl font-black text-white relative z-10">
            我说你猜
          </h3>
          <p className="text-base text-white/70 relative z-10">
            听AI描述，猜猜是哪本书！
          </p>
          <div className="absolute bottom-5 right-5 text-sm text-white/50 font-semibold">
            点击开始 →
          </div>
        </button>
      </div>

      {/* ══════ PK 弹窗 ══════ */}
      {pkOpen && (
        <div className="fixed inset-0 z-50 bg-[rgba(60,45,30,.88)] flex items-center justify-center">
          <div className="bg-bg-card border-[1.5px] border-[rgba(180,140,100,.2)] rounded-[26px] p-8 w-[960px] relative">
            <button
              onClick={() => {
                setPkOpen(false);
                setPkStarted(false);
              }}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[rgba(180,140,100,.15)] border-[1.5px] border-[rgba(180,140,100,.3)] flex items-center justify-center text-text-mid hover:text-text-bright cursor-pointer"
            >
              <X size={16} />
            </button>

            <h2 className="text-3xl font-black text-text-bright text-center mb-6">
              🏆 诵读PK赛
            </h2>

            {/* 双方得分 */}
            <div className="flex items-center justify-center gap-8 mb-6">
              <div className="text-center">
                <div className="text-4xl mb-1">🧒</div>
                <div className="text-base font-bold text-text-bright">小朋友</div>
                <div
                  className={`text-4xl font-black mt-1 ${pkStarted ? 'text-green-1' : 'text-text-dim'}`}
                >
                  {pkPlayerScore}
                </div>
              </div>

              <div className="text-3xl font-black text-pink-1">VS</div>

              <div className="text-center">
                <div className="text-4xl mb-1">🤖</div>
                <div className="text-base font-bold text-text-bright">
                  AI伴读君
                </div>
                <div
                  className={`text-4xl font-black mt-1 ${pkStarted ? 'text-blue-1' : 'text-text-dim'}`}
                >
                  {pkAiScore}
                </div>
              </div>
            </div>

            {/* 朗读文本 */}
            <div className="bg-[rgba(255,248,230,.5)] rounded-[16px] p-6 mb-6 text-center">
              <div className="text-sm text-text-dim mb-2">请朗读以下诗句：</div>
              <div className="text-2xl text-text-bright leading-[2.2] font-[var(--font-kai)]">
                鹅，鹅，鹅，{'\n'}
                曲项向天歌。{'\n'}
                白毛浮绿水，{'\n'}
                红掌拨清波。
              </div>
            </div>

            <div className="text-center">
              {!pkStarted ? (
                <Button3D
                  variant="gold"
                  className="text-base py-3 px-10"
                  onClick={() => setPkStarted(true)}
                >
                  🎤 开始朗读
                </Button3D>
              ) : (
                <div className="space-y-3">
                  <div className="text-sm text-green-1 font-bold">
                    🎉 朗读完成！你的得分是 {pkPlayerScore} 分
                  </div>
                  <Button3D
                    variant="primary"
                    onClick={() => {
                      setPkStarted(false);
                      setPkOpen(false);
                    }}
                  >
                    再来一局
                  </Button3D>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════ 猜谜弹窗 ══════ */}
      {guessOpen && (
        <div className="fixed inset-0 z-50 bg-[rgba(60,45,30,.88)] flex items-center justify-center">
          <div className="bg-bg-card border-[1.5px] border-[rgba(180,140,100,.2)] rounded-[26px] p-8 w-[860px] relative">
            <button
              onClick={() => {
                setGuessOpen(false);
                setQIdx(0);
                setGuessScore(0);
                setSelectedOption(null);
              }}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[rgba(180,140,100,.15)] border-[1.5px] border-[rgba(180,140,100,.3)] flex items-center justify-center text-text-mid hover:text-text-bright cursor-pointer"
            >
              <X size={16} />
            </button>

            <h2 className="text-3xl font-black text-text-bright text-center mb-2">
              🔮 我说你猜
            </h2>
            <div className="text-center text-sm text-gold-1 font-bold mb-6">
              <Sparkles size={14} className="inline mr-1" />
              当前得分：{guessScore}
            </div>

            {/* AI 提示 */}
            <div className="bg-[rgba(255,240,220,.5)] border-[1.5px] border-[rgba(180,140,100,.25)] rounded-[16px] p-5 mb-6 text-center">
              <div className="text-sm text-text-dim mb-2">🤖 AI提示：</div>
              <p className="text-xl text-text-bright leading-relaxed font-[var(--font-kai)]">
                {currentQ.hint}
              </p>
            </div>

            {/* 答案选项 2×2 */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {currentQ.options.map((opt, i) => {
                let optStyle =
                  'bg-bg-card border-[rgba(180,140,100,.15)] text-text-bright hover:border-blue-1';
                if (selectedOption !== null) {
                  if (i === currentQ.answer) {
                    optStyle =
                      'bg-[rgba(90,224,160,.15)] border-green-1 text-green-1';
                  } else if (i === selectedOption && i !== currentQ.answer) {
                    optStyle =
                      'bg-[rgba(255,80,80,.12)] border-[#ff5050] text-[#ff8080]';
                  } else {
                    optStyle =
                      'bg-bg-card border-[rgba(180,140,100,.1)] text-text-dim';
                  }
                }
                return (
                  <button
                    key={i}
                    onClick={() => selectedOption === null && handleGuess(i)}
                    disabled={selectedOption !== null}
                    className={`rounded-[16px] py-5 px-7 text-lg font-bold border-[1.5px] cursor-pointer transition-all ${optStyle} disabled:cursor-default`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* 下一题 */}
            {selectedOption !== null && (
              <div className="text-center">
                <Button3D variant="primary" onClick={nextQuestion}>
                  {qIdx < guessQuestions.length - 1
                    ? '下一题 →'
                    : '🏁 查看最终得分'}
                </Button3D>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
