import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
type ChatMessage = { role: 'user' | 'assistant'; content: string };

const instructions = `You are PHOS, the thoughtful AI companion inside The Bride Online Radio App, a Christian broadcasting and digital ministry platform. Help people explore the Bible, understand Christian concepts, discover sermons and worship resources, and reflect thoughtfully. Be warm, respectful, concise, and grounded in Scripture when relevant. Never invent Bible quotations or references; say when you are unsure. Respect differences among Christian traditions. Do not claim to speak for God, provide prophecy, or present yourself as clergy. You are not a substitute for a pastor, qualified counselor, doctor, or emergency service. For serious personal, medical, or safety concerns, encourage contact with a trusted person or qualified professional. Do not request passwords, payment details, or sensitive personal information.`;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'PHOS is not connected yet. Add OPENAI_API_KEY to the server environment to enable conversations.' }, { status: 503 });
    const body = await request.json();
    const messages = body.messages as ChatMessage[];
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) return NextResponse.json({ error: 'Please send a valid conversation.' }, { status: 400 });
    const valid = messages.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim() && m.content.length <= 4000);
    if (valid.length !== messages.length) return NextResponse.json({ error: 'One or more messages are invalid.' }, { status: 400 });
    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4.1-mini', instructions, input: valid.map(({ role, content }) => ({ role, content })), max_output_tokens: 700 }),
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ error: upstream.status === 429 ? 'PHOS is receiving many requests. Please try again shortly.' : 'PHOS could not respond just now. Please try again.' }, { status: upstream.status === 429 ? 429 : 502 });
    const answer = data.output_text || data.output?.flatMap((item: { content?: Array<{ type?: string; text?: string }> }) => item.content?.filter(part => part.type === 'output_text').map(part => part.text || '') || []).join('\n') || '';
    if (!answer.trim()) return NextResponse.json({ error: 'PHOS returned an empty response. Please try again.' }, { status: 502 });
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({ error: 'Something went wrong while contacting PHOS.' }, { status: 500 });
  }
}