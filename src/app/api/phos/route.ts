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
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) return NextResponse.json({ error: 'Please send a ¶»§q«^