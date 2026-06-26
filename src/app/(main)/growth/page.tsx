'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { badges } from '@/data/badges';
import { Card3D } from '@/components/ui/Card3D';
import { useToast } from '@/components/ui/Toast';

/* ── Tab 定义 ── */
const tabs = [
  { key: 'report', emoji: '📊', label: '阅读报告' },
  { key: 'badges', emoji: '🏅', label: '勋章荣誉墙' },
  { key: 'parent', emoji: '👨‍👩‍👧', label: '家长端' },
] as const;

type TabKey = (typeof tabs)[number]['key'];

/* ── 指标数据 ── */
const metrics = [
  { label: '阅读时长', value: '142', unit: '分钟', emoji: '⏱️', color: 'text-blue-1' },
  { label: '完成书目', value: '3', unit: '本', emoji: '📚', color: 'text-purple-1' },
  { label: '掌握古诗', value: '12', unit: '首', emoji: '🎋', color: 'text-green-1' },
  { label: '朗读平均分', value: '91', unit: '分', emoji: '🎤', color: 'text-gold-1' },
];

/* ── 每日阅读分钟 (模拟) ── */
const weeklyData = [
  { day: '周一', mins: 25 },
  { day: '周二', mins: 18 },
  { day: '周三', mins: 30 },
  { day: '周四', mins: 22 },
  { day: '周五', mins: 15 },
  { day: '周六', mins: 35 },
  { day: '周日', mins: 28 },
];
const maxMins = Math.max(...weeklyData.map((d) => d.mins));

export default function GrowthPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('report');
  const [period, setPeriod] = useState<'week' | 'month' | 'all'>('week');
  const [readingGoal, setReadingGoal] = useState(30);
  const [poemGoal, setPoemGoal] = useState(5);
  const [notifDaily, setNotifDaily] = useState(true);
  const [notifWeekly, setNotifWeekly] = useState(true);
  const [notifBadge, setNotifBadge] = useState(false);
  const { showToast } = useToast();

  return (
    <div className="h-full flex flex-col px-10 py-5">
      {/* ── 顶栏 ── */}
      <div className="flex items-center gap-4 mb-4 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-text-mid hover:text-blue-1 transition-colors text-base font-semibold"
        >
          <ArrowLeft size={20} />
          <span>返回首页</span>
        </Link>
        <h1 className="text-3xl font-black text-text-bright">🌟 成长中心</h1>

        {/* Tabs */}
        <div className="flex gap-2 ml-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`rounded-[20px] py-2.5 px-6 text-base font-bold cursor-pointer transition-all border-none
                ${
                  activeTab === t.key
                    ? 'bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] text-white shadow-[0_4px_16px_rgba(180,120,80,.35)]'
                    : 'bg-bg-card text-text-mid hover:text-text-bright border-[1.5px] border-[rgba(180,140,100,.15)]'
                }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── 内容区 ── */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {/* ════════ 阅读报告 ════════ */}
        {activeTab === 'report' && (
          <div className="space-y-5">
            {/* 周期选择 */}
            <div className="flex gap-2">
              {(
                [
                  { key: 'week', label: '本周' },
                  { key: 'month', label: '本月' },
                  { key: 'all', label: '全部' },
                ] as const
              ).map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPeriod(p.key)}
                  className={`rounded-[14px] py-2 px-5 text-sm font-bold cursor-pointer transition-all border-none
                    ${
                      period === p.key
                        ? 'bg-[#FF8B6B] text-white'
                        : 'bg-bg-card text-text-dim border-[1.5px] border-[rgba(180,140,100,.12)] hover:text-text-bright'
                    }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* 四项指标 */}
            <div className="grid grid-cols-4 gap-4">
              {metrics.map((m) => (
                <Card3D key={m.label} className="text-center p-5">
                  <div className="text-4xl mb-2">{m.emoji}</div>
                  <div className={`text-4xl font-black ${m.color}`}>
                    {m.value}
                  </div>
                  <div className="text-sm text-text-dim mt-1">
                    {m.unit} · {m.label}
                  </div>
                </Card3D>
              ))}
            </div>

            {/* 柱状图 */}
            <Card3D className="p-7">
              <h3 className="text-lg font-bold text-text-bright mb-5">
                📈 每日阅读时长
              </h3>
              <div className="flex items-end gap-4 h-[200px]">
                {weeklyData.map((d) => (
                  <div
                    key={d.day}
                    className="flex-1 flex flex-col items-center gap-2"
                  >
                    <span className="text-sm text-text-dim font-semibold">
                      {d.mins}m
                    </span>
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#FF6B5A] to-[#FF8B6B] transition-all"
                      style={{
                        height: `${(d.mins / maxMins) * 140}px`,
                      }}
                    />
                    <span className="text-sm text-text-dim">{d.day}</span>
                  </div>
                ))}
              </div>
            </Card3D>

            {/* 进步趋势 */}
            <Card3D className="p-5">
              <h3 className="text-lg font-bold text-text-bright mb-3">
                🚀 进步趋势
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <TrendingUp size={24} className="text-green-1" />
                  <div>
                    <div className="text-base font-bold text-text-bright">
                      阅读速度
                    </div>
                    <div className="text-sm text-green-1">↑ 提升 15%</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <TrendingUp size={24} className="text-green-1" />
                  <div>
                    <div className="text-base font-bold text-text-bright">
                      朗读准确度
                    </div>
                    <div className="text-sm text-green-1">↑ 提升 8%</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <TrendingDown size={24} className="text-orange-1" />
                  <div>
                    <div className="text-base font-bold text-text-bright">
                      古诗背诵
                    </div>
                    <div className="text-sm text-orange-1">→ 持平</div>
                  </div>
                </div>
              </div>
            </Card3D>
          </div>
        )}

        {/* ════════ 勋章荣誉墙 ════════ */}
        {activeTab === 'badges' && (
          <div className="grid grid-cols-3 gap-5">
            {badges.map((b) => (
              <Card3D
                key={b.id}
                className={`p-6 text-center ${!b.unlocked ? 'opacity-60' : ''}`}
              >
                <div
                  className={`text-6xl mb-3 ${!b.unlocked ? 'grayscale' : ''}`}
                >
                  {b.emoji}
                </div>
                <div className="text-lg font-bold text-text-bright mb-1">
                  {b.name}
                </div>
                <div className="text-sm text-text-dim mb-3">{b.condition}</div>

                {/* 进度条 */}
                <div className="h-2 bg-[rgba(180,140,100,.1)] rounded-full overflow-hidden mb-1.5">
                  <div
                    className={`h-full rounded-full transition-all ${
                      b.unlocked
                        ? 'bg-gradient-to-r from-[#6DD4A1] to-[#4DC08A]'
                        : 'bg-gradient-to-r from-[#FF8B6B] to-[#A78BFA]'
                    }`}
                    style={{ width: `${b.progress}%` }}
                  />
                </div>
                <div className="text-xs text-text-dim font-semibold">
                  {b.unlocked ? '✅ 已解锁' : `${b.progress}%`}
                </div>
              </Card3D>
            ))}
          </div>
        )}

        {/* ════════ 家长端 ════════ */}
        {activeTab === 'parent' && (
          <div className="grid grid-cols-2 gap-6">
            {/* 目标设置 */}
            <Card3D className="p-6">
              <h3 className="text-xl font-bold text-text-bright mb-5">
                🎯 学习目标设置
              </h3>

              <div className="space-y-5">
                {/* 每日阅读时间 */}
                <div>
                  <label className="text-base text-text-mid font-semibold mb-2 block">
                    每日阅读时间（分钟）
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={10}
                      max={60}
                      step={5}
                      value={readingGoal}
                      onChange={(e) => setReadingGoal(Number(e.target.value))}
                      className="flex-1 accent-blue-1 h-2"
                    />
                    <span className="text-lg font-black text-blue-1 w-14 text-center tabular-nums">
                      {readingGoal}
                    </span>
                  </div>
                </div>

                {/* 每周古诗数 */}
                <div>
                  <label className="text-base text-text-mid font-semibold mb-2 block">
                    每周学习古诗（首）
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={15}
                      step={1}
                      value={poemGoal}
                      onChange={(e) => setPoemGoal(Number(e.target.value))}
                      className="flex-1 accent-purple-1 h-2"
                    />
                    <span className="text-lg font-black text-purple-1 w-14 text-center tabular-nums">
                      {poemGoal}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => showToast('学习目标已保存 ✅')}
                  className="w-full rounded-[16px] py-3.5 bg-gradient-to-br from-[#FF8B6B] to-[#A78BFA] text-white text-base font-bold cursor-pointer transition-all hover:scale-[1.02] active:scale-95 border-none"
                >
                  保存目标
                </button>
              </div>
            </Card3D>

            {/* 通知设置 */}
            <Card3D className="p-6">
              <h3 className="text-xl font-bold text-text-bright mb-5">
                🔔 通知设置
              </h3>

              <div className="space-y-4">
                <ToggleRow
                  label="每日阅读提醒"
                  desc="每天定时提醒孩子阅读"
                  checked={notifDaily}
                  onChange={setNotifDaily}
                />
                <ToggleRow
                  label="每周学习报告"
                  desc="每周日推送学习报告"
                  checked={notifWeekly}
                  onChange={setNotifWeekly}
                />
                <ToggleRow
                  label="勋章解锁通知"
                  desc="新勋章解锁时通知"
                  checked={notifBadge}
                  onChange={setNotifBadge}
                />
              </div>

              <div className="mt-6 pt-5 border-t-[1.5px] border-[rgba(180,140,100,.1)]">
                <h4 className="text-base font-bold text-text-bright mb-3">
                  📊 本周摘要
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[rgba(255,240,230,.4)] rounded-[12px] p-3 text-center">
                    <div className="text-2xl font-black text-blue-1">142</div>
                    <div className="text-xs text-text-dim">分钟阅读</div>
                  </div>
                  <div className="bg-[rgba(255,240,230,.4)] rounded-[12px] p-3 text-center">
                    <div className="text-2xl font-black text-purple-1">4</div>
                    <div className="text-xs text-text-dim">首新古诗</div>
                  </div>
                </div>
              </div>
            </Card3D>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 开关组件 ── */
function ToggleRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-base font-bold text-text-bright">{label}</div>
        <div className="text-sm text-text-dim">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`w-12 h-7 rounded-full relative cursor-pointer transition-all border-none ${
          checked ? 'bg-[#6DD4A1]' : 'bg-[rgba(180,140,100,.15)]'
        }`}
      >
        <div
          className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  );
}
