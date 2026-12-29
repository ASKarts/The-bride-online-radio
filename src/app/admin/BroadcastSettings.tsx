'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Radio, Save, ExternalLink, Play, Pause } from 'lucide-react';

export default function BroadcastSettings() {
  const [url, setUrl] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [status, setStatus] = useState('Loading current stream settings…');
  const [busy, setBusy] = useState(false);
  const preview = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let active = true;
    const player = preview.current;
    const audioPreview = preview.current;
    fetch('/api/broadcast', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : Promise.reject(new Error('Could not load settings.')))
      .then(data => { if (active) { setUrl(data.streamUrl || ''); setIsLive(Boolean(data.isLive)); setStatus(data.streamUrl ? 'A stream URL is configured.' : 'No stream URL configured yet.'); } })
      .catch(() => { if (active) setStatus('Could not load stream settings.'); });
    return () => { active = false; audioPreview?.pause(); };
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus('Saving broadcast settings…');
    try {
      const response = await fetch('/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ streamUrl: url, isLive: isLive && Boolean(url.trim()) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save settings.');
      setIsLive(Boolean(data.isLive));
      setStatus(!url.trim() ? 'Saved. The stream URL has been cleared; the station is OFF AIR.' : isLive ? 'Saved. The station is marked ON AIR.' : 'Saved. The station is OFF AIR.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not save settings.');
    } finally { setBusy(false); }
  }

  async function testStream() {
    const player = preview.current;
    if (!player || !url.trim()) { setStatus('Enter and save a stream URL before testing it.'); return; }
    try {
      setStatus('Testing the stream…');
      player.src = url.trim();
      player.load();
      await player.play();
      setPreviewing(true);
      setStatus('Stream test is playing on this device.');
    } catch {
      setPreviewing(false);
      setStatus('The stream could not play here. Check the URL, provider format and stream availability.');
    }
  }

  function stopTest() {
    preview.current?.pause();
    setPreviewing(false);
    setStatus('Stream test stopped.');
  }

  return <section className="broadcast-settings" id="broadcast">
    <div className="broadcast-settings-heading"><Radio size={21}/><div><h2>In His Presence — Live audio</h2><p>Enter the direct HTTPS audio stream URL from your radio streaming provider. Save it once; listeners will receive the updated stream automatically.</p></div></div>
    <form onSubmit={save}>
      <label htmlFor="radio-stream-url">Radio stream URL</label>
      <input id="radio-stream-url" type="url" inputMode="url" placeholder="https://stream.example.com/live.mp3" value={url} onChange={e=>setUrl(e.target.value)} autoComplete="url"/>
      <label className="broadcast-live-toggle squash-toggle"><input type="checkbox" checked={isLive} onChange={e=>setIsLive(e.target.checked)} disabled={!url.trim()}/> I confirm a live programme is currently broadcasting</label>
      <div className="broadcast-settings-actions">
        <button type="submit" disabled={busy}><Save size={15}/>{busy?'Saving…':'Save stream settings'}</button>
        {!previewing ? <button type="button" onClick={()=>void testStream()} disabled={!url.trim() || busy}><Play size={14}/> Test stream</button> : <button type="button" onClick={stopTest}><Pause size={14}/> Stop test</button>}
        {url&&<a href={url} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Open stream</a>}
      </div>
      <audio ref={preview} preload="none" onPlaying={()=>setPreviewing(true)} onPause={()=>setPreviewing(false)} onError={()=>{setPreviewing(false);setStatus('The test stream could not be played.')}}/>
      <p role="status" aria-live="polite">{status}</p>
      <small>Only administrators can save these settings. Switch the confirmation on only while a live programme is actually being broadcast; switch it off when the programme ends. Listeners see OFF AIR when this is off. Use a direct HTTPS audio stream URL (for example MP3 or AAC), not a webpage link. Testing plays audio only after you press Test stream.</small>
    </form>
  </section>;
}
