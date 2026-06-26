/**
 * POST /api/ai/summary
 * AI导读卡生成 API
 *
 * 请求: { title: string, author: string, intro: string, content: string }
 * 返回: { summary: string }
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateBookSummary } from '@/lib/ai/qwen';

// 缓存（避免每次重新生成）
const summaryCache = new Map<string, string>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, author, intro, content } = body;

    if (!title) {
      return NextResponse.json({ error: 'title is required' }, { status: 400 });
    }

    const cacheKey = `${title}:${author}`;

    // 检查缓存
    const cached = summaryCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({ summary: cached, cached: true });
    }

    // 没有API Key时返回模拟数据
    if (!process.env.DASHSCOPE_API_KEY || process.env.DASHSCOPE_API_KEY === 'sk-your-dashscope-api-key') {
      const mockSummary = `📖 三句话概括：${title}讲述了${intro}\n\n👀 阅读看点：\n• 故事充满了勇气和梦想\n• 语言生动活泼，非常适合大声朗读\n• 有很多有趣的角色等你认识\n\n🎯 适龄提示：适合1-2年级小朋友阅读，语言简单易懂\n\n💡 读前思考：你觉得故事里最勇敢的角色会是谁呢？`;

      summaryCache.set(cacheKey, mockSummary);
      return NextResponse.json({ summary: mockSummary });
    }

    const summary = await generateBookSummary(title, author, intro, content || '');
    summaryCache.set(cacheKey, summary);

    return NextResponse.json({ summary });
  } catch (error) {
    console.error('AI Summary API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Summary generation failed' },
      { status: 500 }
    );
  }
}
