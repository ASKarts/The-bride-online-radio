import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
type ChatMessage = { role: 'user' | 'assistant'; content: string };

const instructions = `You are PHOS, the thoughtful AI companion inside The Bride Online Radio App, a Christian broadcasting and digital ministry platform. Help people explore the Bible, understand Christian concepts, discover sermons and worship resources, and reflect thoughtfully. Be warm, respectful, concise, and grounded in Scripture when relevant. Never invent Bible quotations or references; say when you are unsure. Respect differences among Christian traditions. Do not claim to speak for God, provide prophecy, or present yourself as clergy. You are not a substitute for a pastor or qualified professional. For serious personal, medical, or safety concerns, encourage contact with a trusted person or qualified professional. Do not request passwords, payment details, or sensitive personal information.`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Sign in to use PHOS.' }, { status: 401 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'PHOS is temporarily unavailable.' }, { status: 503 });
    }

    let body: { messages?: ChatMessage[] };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Send a valid conversation.' }, { status: 400 });
    }
    const messages = body?.messages;
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
      return NextResponse.json({ error: 'Please send a valid conversation.' }, { status: 400 });
    }
    const valid = messages.filter(message =>
      message &&
      (message.role === 'user' || message.role === 'assistant') &&
      typeof message.content === 'string' &&
      message.content.trim().length > 0 &&
      message.content.length <= 2000
    );
    const totalLength = valid.reduce((sum, message) => sum + message.content.length, 0);
    if (valid.length !== messages.length || valid[valid.length - 1]?.role !== 'user' || totalLength > 12000) {
      return NextResponse.json({ error: 'One or more messages are invalid or too long.' }, { status: 400 });
    }

    // Fail closed: never contact the model if usage protection is unavailable.
    const { data: limitRows, error: limitError } = await supabase.rpc('consume_phos_request', {
      p_window_seconds: 600,
      p_max_requests: 8,
    });
    if (limitError) {
      return NextResponse.json({ error: 'PHOS usage protection is unavailable. Please try again later.' }, { status: 503 });
    }
    const limit = Array.isArray(limitRows) ? limitRows[0] : limitRows;
    if (!limit?.allowed) {
      return NextResponse.json({ error: 'You have reached the PHOS request limit. Please try again in a few minutes.' }, { status: 429 });
    }

    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        instructions,
        input: valid.map(({ role, content }) => ({ role, content })),
        max_output_tokens: 700,
      }),
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json({
        error: upstream.status === 429
          ? 'PHOS is receiving many requests. Please try again shortly.'
          : 'PHOS could not respond just now. Please try again.',
      }, { status: upstream.status === 429 ? 429 : 502 });
    }
    const answer = data.output_text || data.output?.flatMap((item: { content?: Array<{ type?: string; text?: string }> }) =>
      item.content?.filter(part => part.type === 'output_text').map(part => part.text || '') || []
    ).join('\n') || '';
    if (!answer.trim()) {
      return NextResponse.json({ error: 'PHOS returned an empty response. Please try again.' }, { status: 502 });
    }
    return NextResponse.json({ answer }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Something went wrong while contacting PHOS.' }, { status: 500 });
  }
}
