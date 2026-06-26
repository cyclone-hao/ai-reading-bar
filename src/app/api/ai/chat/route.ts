/**
 * POST /api/ai/chat
 * AI读书助手 — 流式对话 API
 *
 * 请求: { bookContent: string, question: string, readProgress: number }
 * 返回: SSE 流式文本
 */

import { NextRequest } from 'next/server';
import { askBook } from '@/lib/ai/qwen';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookContent, question, readProgress = 100 } = body;

    if (!question) {
      return new Response(JSON.stringify({ error: 'question is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 没有API Key时返回模拟响应
    if (!process.env.DASHSCOPE_API_KEY || process.env.DASHSCOPE_API_KEY === 'sk-your-dashscope-api-key') {
      const mockResponses = [
        '这个问题很好呢！根据你读到的内容，小鲤鱼小红是一个非常勇敢的角色。它不怕困难，一直坚持练习跳龙门。你觉得小红最让你感动的地方是什么呢？ 🐟✨',
        '好问题！故事里告诉我们，只要有梦想并且努力去实现，就一定能成功。就像小鲤鱼们一样，虽然龙门很高很高，但它们没有放弃。你在生活中有没有类似的经历呀？ 🌟',
        '你观察得真仔细！作者用了很多生动的描写，让我们好像真的看到了清澈的小河和勇敢的鲤鱼们。你最喜欢故事里的哪个场景呢？ 📖',
      ];

      const mockText = mockResponses[Math.floor(Math.random() * mockResponses.length)];

      // 模拟流式输出
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const chars = [...mockText];
          for (const char of chars) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: char })}\n\n`));
            await new Promise((r) => setTimeout(r, 30 + Math.random() * 50));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    // 使用通义千问流式输出
    const generator = await askBook(bookContent || '', question, readProgress);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of generator) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('AI Chat API error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'AI chat failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
