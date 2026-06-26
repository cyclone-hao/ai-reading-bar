/**
 * 通义千问 (Qwen) LLM 客户端
 * 通过阿里云百炼平台 DashScope OpenAI-compatible API 调用
 *
 * 文档: https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope
 */

import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.DASHSCOPE_API_KEY,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
});

// 模型选择策略
export const QWEN_MODELS = {
  /** 轻量任务：词汇释义、简单问答（<¥0.001/次） */
  light: 'qwen-turbo',
  /** 中等任务：章节摘要、导读生成（¥0.02-0.05/次） */
  medium: 'qwen-plus',
  /** 重度任务：深度理解、跨书关联（¥0.10-0.30/次） */
  heavy: 'qwen-max',
} as const;

/** 非流式调用 */
export async function chatComplete(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }
): Promise<string> {
  const response = await client.chat.completions.create({
    model: options?.model ?? QWEN_MODELS.medium,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2048,
    stream: false,
  });

  return response.choices[0]?.message?.content ?? '';
}

/** 流式调用 — 返回 AsyncGenerator */
export async function chatStream(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }
): Promise<AsyncGenerator<string, void, unknown>> {
  const response = await client.chat.completions.create({
    model: options?.model ?? QWEN_MODELS.medium,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2048,
    stream: true,
  });

  async function* generator() {
    for await (const chunk of response) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) yield content;
    }
  }

  return generator();
}

/**
 * AI读书助手 — 基于书目内容的问答
 * 关键：防剧透机制，只基于已读内容回答
 */
export async function askBook(
  bookContent: string,
  question: string,
  readProgress: number // 0-100, 百分比
): Promise<AsyncGenerator<string, void, unknown>> {
  const systemPrompt = `你是一个友好的儿童读书助手，名叫"书小伴"。
你正在帮助小朋友理解他们正在阅读的书。

重要规则：
1. 只根据孩子已经读到的内容回答问题，绝不透露后面的剧情（防剧透）
2. 用简单易懂的语言，适合小学生理解
3. 鼓励孩子思考，适当提问引导
4. 回答要有趣、生动，可以加入小emoji
5. 如果孩子问的是和书无关的问题，温和地引导回书本内容

以下是这本书的内容（孩子已读到${readProgress}%的位置）：
---
${bookContent}
---

请基于孩子已读到的部分来回答问题。`;

  return chatStream(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: question },
    ],
    { model: QWEN_MODELS.medium, temperature: 0.8 }
  );
}

/**
 * 生成AI导读卡
 */
export async function generateBookSummary(
  title: string,
  author: string,
  intro: string,
  fullContent: string
): Promise<string> {
  const prompt = `请为以下儿童读物生成一份简短的"AI导读卡"，面向小学生阅读：

书名：${title}
作者：${author}
简介：${intro}

内容摘要：
${fullContent.slice(0, 3000)}

请按以下格式输出：
📖 三句话概括：（用3句简洁的话概括这个故事）
👀 阅读看点：（列出2-3个有趣的看点，吸引孩子阅读）
🎯 适龄提示：（适合什么年级，阅读难度如何）
💡 读前思考：（提出1个有趣的问题，让孩子带着问题去读）`;

  return chatComplete(
    [
      { role: 'system', content: '你是儿童文学导读专家，擅长为小学生撰写简洁有趣的导读。' },
      { role: 'user', content: prompt },
    ],
    { model: QWEN_MODELS.light, temperature: 0.7 }
  );
}

/**
 * 词汇释义
 */
export async function explainVocab(
  word: string,
  context: string
): Promise<{
  pinyin: string;
  meaning: string;
  example: string;
  related: string[];
}> {
  const prompt = `请为小学生解释以下词语：

词语：${word}
上下文：${context}

请按JSON格式回答：
{
  "pinyin": "拼音",
  "meaning": "简明释义（适合小学生理解）",
  "example": "用这个词造一个句子",
  "related": ["近义词1", "近义词2"]
}`;

  const result = await chatComplete(
    [
      { role: 'system', content: '你是小学语文老师，擅长用简单易懂的方式解释词语。请严格按照JSON格式回答。' },
      { role: 'user', content: prompt },
    ],
    { model: QWEN_MODELS.light, temperature: 0.3 }
  );

  try {
    return JSON.parse(result);
  } catch {
    return { pinyin: '', meaning: result, example: '', related: [] };
  }
}

/**
 * 生成"我说你猜"游戏的题目
 */
export async function generateGuessQuestion(
  bookContent: string
): Promise<{
  hint: string;
  options: { emoji: string; text: string }[];
  correctIndex: number;
}> {
  const prompt = `根据以下故事内容，生成一道"我说你猜"游戏题。

故事内容：
${bookContent.slice(0, 2000)}

要求：
1. 用第一人称描述故事中的一个角色或场景（3-4句话，不能直接说出答案）
2. 提供2个选项（一个正确，一个错误但有迷惑性）
3. 描述要生动有趣，适合小学生

请按JSON格式回答：
{
  "hint": "第一人称描述（我是...）",
  "options": [
    { "emoji": "🐟", "text": "选项1文字" },
    { "emoji": "🦀", "text": "选项2文字" }
  ],
  "correctIndex": 0
}`;

  const result = await chatComplete(
    [
      { role: 'system', content: '你是儿童游戏设计师，擅长设计有趣的猜谜游戏。请严格按照JSON格式回答。' },
      { role: 'user', content: prompt },
    ],
    { model: QWEN_MODELS.light, temperature: 0.9 }
  );

  try {
    return JSON.parse(result);
  } catch {
    return {
      hint: '我是这个故事里最勇敢的角色...',
      options: [
        { emoji: '🐟', text: '小鲤鱼' },
        { emoji: '🐱', text: '小猫' },
      ],
      correctIndex: 0,
    };
  }
}
