'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Radio, Save, ExternalLink } from 'lucide-react';

export default function BroadcastSettings() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('Loading current stream settings…');
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch('/api/broadcast', { cache: 'no-store' }).then(r => r.json()).then(data => { setUrl(data.streamUrl || ''); setStatus(data.streamUrl ? 'A stream URL is configured.' : 'No stream URL configured yet.'); }).catch(() => setStatus('Could not load stream settings.')); }, []);
  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setStatus('Saving…');
    try {
      const response = await fetch('/api/broadcast', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ streamUrl: url }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save settings.');
      setStatus(url.trim() ? 'Saved. The Live page will use the new stream URL.' : 'Saved. The stream URL has been cleared.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save settings.'); }
    finally { setBusy(false); }
  }
  return <section className="broadcast-settings" id="broadcast"><div className="broadcast-settings-heading"><Radio size={21}/><div><h2>In His Presence — Live audio</h2><p>Paste the HTTPS audio stream URL supplied by your radio streaming provider.</p></div></div><form onSubmit={save}><label htmlFor="radio-stream-url">Radio stream URL</label><input id="radio-stream-url" type="url" inputMode="url" placeholder="https://stream.example.com/live.mp3" value={url} onChange={e=>setUrl(e.target.value)} autoComplete="url"/><div className="broadcast-settings-actions"><button type="submit" disabled={busy}><Save size={15}/>{busy?'Saving…':'Save stream URL'}</button>{url&&<a href={url} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Open stream</a>}</div><p role="status">{status}</p><small>Only administrators can save this setting. Use a direct HTTPS audio stream URL (for example MP3 or AAC), not a webpage link.</small></form></section>;
}