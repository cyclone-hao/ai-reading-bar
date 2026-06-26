# 📚 AI读书吧

> 让 AI 陪你一起探索阅读的奇妙世界 ✨📖

儿童AI智能伴读系统 — 面向TV大屏（1920×1080）的阅读伴侣应用。

## ✨ 核心功能

### 🎙️ AI智能伴读
- **3种预置音色**：温柔姐姐音、爷爷讲故事音、小朋友同伴音
- **家人声音克隆**：录制30秒音频，AI克隆父母声音用于伴读
- **逐字高亮伴读**：CosyVoice字级时间戳驱动，文字随朗读逐字变色
- **跟读评分**：多维度朗读评测（发音准确性、流利度、完整度）

### 📖 3D翻页阅读器
- CSS 3D翻页动画（书脊+纸张纹理+阴影）
- 键盘导航（←/→翻页、Space播放/暂停、Esc关闭）
- 播放控制栏（播放/暂停/停止/进度条/速度调节）

### 🎋 必背古诗
- 1-6年级分级古诗库（75首）
- 拼音注释、朗读播放
- 跟读评分模式

### 🎮 趣味游戏
- **诵读PK**：与AI或家人PK朗读
- **我说你猜**：AI描述角色场景，猜测答题

### 🔍 智能检索
- 语音搜索（Paraformer实时ASR）
- 热门标签快速筛选

### 🌟 成长中心
- 阅读报告（周/月/全部数据统计）
- 勋章荣誉墙（12枚勋章体系）
- 家长端管理（目标设置、推送配置）

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| **Next.js 16** | 全栈框架 (App Router) |
| **React 19** | UI组件 |
| **TailwindCSS v4** | TV大屏样式 |
| **通义千问 (Qwen)** | AI对话、摘要、词汇释义 |
| **CosyVoice** | TTS语音合成 + 声音克隆 |
| **Paraformer** | 实时语音识别 |
| **Zustand** | 状态管理 |
| **Prisma + SQLite** | 数据存储 |

## 🚀 快速开始

### 1. 安装依赖
```bash
cd ai-reading-bar
npm install
```

### 2. 配置环境变量
```bash
cp .env.example .env.local
```
编辑 `.env.local`，填入阿里云百炼平台API Key：
```
DASHSCOPE_API_KEY=sk-your-key-here
```
> API Key获取：https://bailian.console.aliyun.com/

### 3. 初始化数据库
```bash
npx prisma generate
npx prisma db push
```

### 4. 启动开发服务器
```bash
npm run dev
```
打开 http://localhost:3000

## 📁 项目结构

```
src/
├── app/                    # Next.js页面路由
│   ├── page.tsx           # 首页
│   ├── reading/           # 读书吧
│   │   ├── page.tsx       # 书目列表
│   │   └── [bookId]/      # 3D阅读器
│   ├── poetry/            # 古诗
│   ├── voice/             # AI伴读
│   ├── game/              # 趣味游戏
│   ├── search/            # 智能检索
│   ├── growth/            # 成长中心
│   └── api/               # API路由
│       ├── tts/           # 语音合成
│       ├── ai/chat/       # AI对话
│       ├── ai/summary/    # AI摘要
│       ├── voice/clone/   # 声音克隆
│       └── voice/list/    # 音色列表
├── components/            # React组件
│   ├── layout/           # 布局组件
│   ├── ui/               # 基础UI组件
│   ├── reader/           # 阅读器组件
│   └── ...               # 各功能组件
├── lib/ai/               # AI服务封装
│   ├── qwen.ts           # 通义千问
│   ├── tts.ts            # CosyVoice TTS
│   ├── asr.ts            # Paraformer ASR
│   └── voice-clone.ts    # 声音克隆
├── hooks/                # React Hooks
│   ├── useTTS.ts         # 语音合成播放
│   ├── useCharHighlight.ts # 逐字高亮
│   ├── useVoiceClone.ts  # 声音克隆
│   └── useTVRemote.ts   # TV遥控器适配
├── stores/               # Zustand状态管理
└── data/                 # 种子数据
    ├── books.ts          # 书目数据
    ├── poems.ts          # 古诗数据
    └── badges.ts         # 勋章数据
```

## 💰 成本估算

| 阶段 | 月用户 | 月成本 |
|------|--------|--------|
| 开发测试 | 1-10人 | ~¥50 |
| 内测期 | 100人 | ~¥500 |
| 公测期 | 1,000人 | ~¥3,000 |

## 📄 License

MIT
