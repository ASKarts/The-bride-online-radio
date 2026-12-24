'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Radio, Save, ExternalLink } from 'lucide-react';

export default function BroadcastSettings() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('Loading current stream settingsâ€¦');
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch('/api/broadcast', { cache: 'no-store' }).then(r => r.json()).then(data => { setUrl(data.streamUrl || ''); setStatus(data.streamUrl ? 'A stream URL is configured.' : 'No stream URL configured yet.'); }).catch(() => setStatus('Could not load stream settings.')); }, []);
  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setStatus('Savingâ€¦');
    try {
      const response = await fetch('/api/broadcast', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ streamUrl: url }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save settings.');
      setStatus(url.trim() ? 'Saved. The Live page will use the new stream URL.' : 'Saved. The stream URL has been cleared.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save settings.'); }
    finally { setBusy(false); }
  }
  return <section className="broadcast-settings" id="broadcast"><div className="broadcast-settings-heading"><Radio size={21}/><div><h2>In His Presence â€” Live audio</h2><p>Paste the HTTPS audio str¶»§q«^