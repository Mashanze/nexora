// app/api/ai/chat/route.ts
import Anthropic from '@anthropic-ai/sdk';
import { auth } from '@clerk/nextjs/server';
import { NextRequest } from 'next/server';
import {
  LIFE_COACH_PROMPT,
  CONTENT_WRITER_PROMPT,
  BUSINESS_PLAN_PROMPT,
  HUSTLE_COACH_PROMPT,
  GENERAL_ASSISTANT_PROMPT,
  buildUserContext,
} from '@/lib/ai/prompts';
import { createServerClient } from '@/lib/supabase/server';

type Tool = 'coach' | 'content' | 'business' | 'hustle' | 'general';

const TOOL_PROMPTS: Record<Tool, string> = {
  coach: LIFE_COACH_PROMPT,
  content: CONTENT_WRITER_PROMPT,
  business: BUSINESS_PLAN_PROMPT,
  hustle: HUSTLE_COACH_PROMPT,
  general: GENERAL_ASSISTANT_PROMPT,
};

const PLAN_LIMITS: Record<string, number> = {
  free: 10,
  pro: 500,
  elite: Infinity,
};

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response('Unauthorized', { status: 401 });
    }

    const { messages, tool = 'general', conversationId } = await req.json();

    // Get user profile and check limits
    const supabase = createServerClient();
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, plan, full_name')
      .eq('clerk_id', userId)
      .single();

    if (!profile) {
      return new Response('Profile not found', { status: 404 });
    }

    // Check daily message limit
    const today = new Date().toISOString().split('T')[0];
    const { count } = await supabase
      .from('ai_message_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .gte('created_at', `${today}T00:00:00`);

    const limit = PLAN_LIMITS[profile.plan] ?? 10;
    if ((count ?? 0) >= limit) {
      return new Response(
        JSON.stringify({
          error: 'Daily message limit reached',
          upgrade: true,
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get user context
    const [{ data: goals }, { data: habits }, { data: hustles }] = await Promise.all([
      supabase.from('goals').select('title, category, status').eq('user_id', profile.id).eq('status', 'active').limit(5),
      supabase.from('habits').select('title, streak').eq('user_id', profile.id).eq('is_active', true).limit(5),
      supabase.from('hustles').select('name, status, monthly_revenue').eq('user_id', profile.id).limit(3),
    ]);

    const userContext = buildUserContext({
      name: profile.full_name,
      plan: profile.plan,
      goals: goals ?? [],
      habits: habits ?? [],
      hustles: hustles?.map(h => ({ ...h, monthlyRevenue: h.monthly_revenue })) ?? [],
    });

    const systemPrompt = TOOL_PROMPTS[tool as Tool] + userContext;

    // Stream from Anthropic Claude
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY!,
    });

    const stream = await anthropic.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    });

    // Log message usage
    await supabase.from('ai_message_logs').insert({
      user_id: profile.id,
      tool,
      conversation_id: conversationId,
    });

    // Return streaming response
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`));
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('[AI Chat Error]', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
