'use client';

import { useRadio } from '@/components/RadioProvider';
import { Play, Pause, Volume2, VolumeX, Timer, Share2, Radio, Headphones } from 'lucide-react';
import type { CSSProperties } from 'react';

const waveHeights = Array.from({ length: 48 }, (_, index) => 8 + Math.round((Math.sin(index * .71) + 1) * 13) + ((index * 7) % 8));

export default function ListenPage() {
  const radio = useRadio();
  const statusLabel = radio.playing ? 'LIVE · PLAYING' : radio.isLive ? 'READY TO LISTEN' : 'OFF AIR';
  return (
    <main className="player-screen">
      <div className="player-main">
        <div className="player-page-heading"><span>THE BRIDE ONLINE RADIO</span><span>LISTEN</span></div>
        <div className="player-art-wrap">
          <div className="player-art" role="img" aria-label="The Bride Online Radio broadcast artwork" style={{ backgroundImage: 'linear-gradient(0deg,rgba(0,0,0,.68),rgba(0,0,0,.08)),url(https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1800&q=90)' }}>
            <span><Radio size={20} /> THE BRIDE</span>
            <small>WORSHIP · TEACHING · ENCOURAGEMENT</small>
          </div>
        </div>
        <div className="player-title">
          <span className={radio.playing ? 'player-kicker is-live' : 'player-kicker'}><i aria-hidden="true" /> {statusLabel}</span>
          <h1>{radio.displayName || 'In His Presence'}</h1>
          <p aria-live="polite">{radio.message}</p>
        </div>
        <section className={radio.playing ? 'player-wave active' : 'player-wave'} aria-label={radio.playing ? 'Live audio visualiser active' : 'Audio visualiser waiting for playback'} role="img">
          <div className="player-wave-label"><span>AUDIO SIGNAL</span><span>{radio.playing ? 'PLAYING' : radio.status === 'connecting' ? 'CONNECTING' : radio.isLive ? 'STANDBY' : 'OFF AIR'}</span></div>
          <div className="player-wave-bars" aria-hidden="true">{waveHeights.map((height, index) => <i key={index} style={{ '--h': height + 'px', '--wave-index': index } as CSSProperties} />)}</div>
        </section>
        <div className="player-primary-control">
          <button className="player-big-button" type="button" disabled={!radio.isLive} onClick={() => radio.playing ? radio.pause() : void radio.play()} aria-label={!radio.isLive ? 'Station currently off air' : radio.playing ? 'Pause' : 'Play'}>{radio.playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}</button>
          <span>{radio.playing ? 'YOU ARE LISTENING' : radio.isLive ? 'PRESS PLAY TO LISTEN' : 'THE STATION IS CURRENTLY OFF AIR'}</span>
        </div>
        {radio.isLive && radio.status === 'failed' && <button className="player-retry-button" type="button" onClick={() => void radio.retry()}><Radio size={16} /> Retry connection</button>}
        <div className="player-tools">
          <div className="player-volume"><button type="button" onClick={radio.toggleMute} aria-label={radio.muted ? 'Unmute' : 'Mute'}>{radio.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button><input aria-label="Volume" type="range" min="0" max="1" step=".05" value={radio.volume} onChange={(event) => radio.setVolume(Number(event.target.value))} /><small>{Math.round(radio.volume * 100)}%</small></div>
          <label><Timer size={17} /><select aria-label="Sleep timer" defaultValue="" onChange={(event) => radio.setSleepTimer(event.target.value ? Number(event.target.value) : null)}><option value="">Sleep timer</option>{[15, 30, 45, 60, 90].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}</select></label>
          <button type="button" onClick={() => void radio.share()}><Share2 size={17} /> Share</button>
        </div>
        <p className="player-footnote"><Headphones size={14} /> A quiet space for worship, teaching and encouragement.</p>
      </div>
    </main>
  );
}
