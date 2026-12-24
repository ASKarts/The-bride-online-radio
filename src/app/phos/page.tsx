'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, Sparkles } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; content: string };

export default function PhosPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello, I’m PHOS. I can help you explore Scripture, understand Christian concepts, or find a thoughtful place to begin.' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt || busy) return;

    const nextMessages: Message[] = [...messages, { role: 'user' as const, content: prompt }].slice(-20);
    setMessages(nextMessages);
    setInput('');
    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/phos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'PHOS could not respond just now.');
      if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('PHOS returned an empty response. Please try again.');
      setMessages(current => [...current, { role: 'assistant' as const, content: data.answer }].slice(-20));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: '100vh', padding: 'clamp(18px, 4vw, 48px)', background: 'radial-gradient(ellipse at 50% 0%, rgba(201, 169, 110, .16), transparent 55%), #090812', color: '#f5f1fb' }}>
      <div style={{ width: '100%', maxWidth: 860, margin: '0 auto' }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 28 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#e0c995', textDecoration: 'none' }}><ArrowLeft size={18} /> Back to The Bride</Link>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#e0c995', fontSize: 13 }}><Sparkles size={16} /> THE BRIDE · PHOS</span>
        </header>
        <section style={{ border: '1px solid rgba(255,255,255,.12)', borderRadius: 24, background: 'rgba(25,22,39,.88)', padding: 'clamp(18px, 4vw, 32px)', boxShadow: '0 24px 80px rgba(0,0,0,.28)' }}>
          <div style={{ marginBottom: 24 }}>
            <p style={{ color: '#e0c995', fontSize: 12, letterSpacing: 2, fontWeight: 700 }}>A THOUGHTFUL SPACE TO EXPLORE</p>
            <h1 style={{ fontSize: 'clamp(30px, 5vw, 46px)', lineHeight: 1.1, margin: '8px 0 10px' }}>Meet <span style={{ color: '#e0c995' }}>PHOS.</span></h1>
            <p style={{ color: '#b7b0c5', lineHeight: 1.65, margin: 0 }}>Ask questions about Scripture, Christian life, or the ministry’s listening resources. PHOS is an AI assistant, not a pastor or professional adviser.</p>
          </div>
          <div aria-live="polite" style={{ display: 'grid', gap: 14, maxHeight: '52vh', overflowY: 'auto', padding: '4px 2px 18px' }}>
            {messages.map((message, index) => (
              <article key={index} style={{ justifySelf: message.role === 'user' ? 'end' : 'start', width: 'min(100%, 680px)', borderRadius: 16, padding: '14px 16px', background: message.role === 'user' ? 'rgba(83, 105, 75, .24)' : 'rgba(255,255,255,.055)', border: '1px solid rgba(255,255,255,.08)' }}>
                <strong style={{ display: 'block', color: message.role === 'user' ? '#f4f0e6' : '#e0c995', fontSize: 12, marginBottom: 7 }}>{message.role === 'user' ? 'YOU' : 'PHOS'}</strong>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65, margin: 0, color: '#f0ebf8' }}>{message.content}</p>
              </article>
            ))}
            {busy && <p role="status" style={{ color: '#e0c995', margin: 0 }}>PHOS is preparing a response…</p>}
          </div>
          {error && <p role="alert" style={{ color: '#ffb8c0', margin: '8px 0 14px' }}>{error}</p>}
          <form onSubmit={submit} style={{ display: 'flex', alignItems: 'end', gap: 10, borderTop: '1px solid rgba(255,255,255,.1)', paddingTop: 18 }}>
            <textarea aria-label="Message PHOS" value={input} onChange={event => setInput(event.target.value)} placeholder="What would you like to explore?" rows={2} maxLength={4000} disabled={busy} style={{ flex: 1, minWidth: 0, resize: 'vertical', border: '1px solid rgba(255,255,255,.14)', borderRadius: 14, padding: 14, color: '#f5f1fb', background: 'rgba(8,7,16,.65)', font: 'inherit', lineHeight: 1.5 }} />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" style={{ width: 48, height: 48, flex: '0 0 48px', border: 0, borderRadius: 14, background: busy || !input.trim() ? '#5e6356' : '#c9a96e', color: '#fff', display: 'grid', placeItems: 'center', cursor: busy || !input.trim() ? 'not-allowed' : 'pointer' }}><Send size={18} /></button>
          </form>
          <p style={{ color: '#8f879e', fontSize: 11, lineHeight: 1.5, margin: '12px 0 0' }}>Please do not share passwords, payment information, or other sensitive personal details.</p>
        </section>
      </div>
    </main>
  );
}
