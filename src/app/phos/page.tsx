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
    <main className="phos-shell">
      <div className="phos-container">
        <header className="phos-header">
          <Link href="/" className="phos-back"><ArrowLeft size={17} /> THE BRIDE</Link>
          <span className="phos-brand"><Sparkles size={15} /> PHOS</span>
        </header>
        <section className="phos-intro">
          <span className="phos-kicker">A THOUGHTFUL SPACE TO EXPLORE</span>
          <h1>Questions welcome.<br /><em>Explore with care.</em></h1>
          <p>Explore Scripture and Christian concepts with PHOS. It is an AI assistant, not a pastor or professional adviser.</p>
        </section>
        <section className="phos-workspace" aria-label="PHOS conversation">
          <div className="phos-conversation" aria-live="polite">
            {messages.map((message, index) => (
              <article key={index} className={'phos-message ' + (message.role === 'user' ? 'is-user' : 'is-assistant')}>
                <span>{message.role === 'user' ? 'YOU' : 'PHOS'}</span>
                <p>{message.content}</p>
              </article>
            ))}
            {busy && <p role="status" className="phos-pending">PHOS is preparing a response…</p>}
          </div>
          {error && <p role="alert" className="phos-error">{error}</p>}
          <form onSubmit={submit} className="phos-form">
            <label className="phos-input-label" htmlFor="phos-message">YOUR QUESTION</label>
            <div className="phos-input-row">
              <textarea id="phos-message" aria-label="Message PHOS" value={input} onChange={event => setInput(event.target.value)} placeholder="What would you like to explore?" rows={2} maxLength={4000} disabled={busy} />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send message"><Send size={18} /></button>
            </div>
          </form>
          <p className="phos-disclaimer">Do not share passwords, payment information, or other sensitive personal details.</p>
        </section>
      </div>
    </main>
  );
}
