'use client';
import { useRadio } from '@/components/RadioProvider';
import { Play, Pause, Volume2, VolumeX, Timer, Share2, Radio, Headphones, ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
const waveHeights = Array.from({ length: 64 }, (_, i) => 8 + Math.round((Math.sin(i * .71) + 1) * 18) + ((i * 7) % 9));
export default function ListenPage() {
 const radio = useRadio();
 const status = radio.playing ? 'LIVE · PLAYING' : radio.isLive ? 'READY TO LISTEN' : 'OFF AIR';
 return <main className="listening-room-page" data-experience="listening-room-player">
  <div className="listen-room-topline"><span>THE BRIDE / ONLINE RADIO</span><span>02 — IN HIS PRESENCE</span><span>ACCRA · GHANA</span></div>
  <section className="listen-room-stage">
   <div className="listen-room-art" role="img" aria-label="The In His Presence sound sculpture artwork">
    <div className="listen-room-rings"><i/><i/><i/><i/></div><div className="listen-room-disc"><span>IN HIS<br/>PRESENCE</span><small>THE BRIDE · RADIO</small></div>
    <div className={radio.playing?'listen-room-pulse is-playing':'listen-room-pulse'}/><span className="listen-room-art-caption">A SOUND / A STILLNESS / A SPACE</span>
   </div>
   <div className="listen-room-copy">
    <p className="listen-room-kicker"><i className={radio.playing?'is-playing':''}/>{status}</p>
    <p className="listen-room-index">NOW PLAYING / 001</p>
    <h1>{radio.displayName||'In His Presence'}</h1>
    <p className="listen-room-description" aria-live="polite">{radio.message}</p>
    <div className={radio.playing?'listen-room-wave is-playing':'listen-room-wave'} role="img" aria-label={radio.playing?'Audio visualiser active':'Audio visualiser waiting for playback'}>{waveHeights.map((height,i)=><i key={i} style={{'--wave-height':height+'px','--wave-index':i} as CSSProperties}/>)}</div>
    <div className="listen-room-main-control"><button type="button" disabled={!radio.isLive} onClick={()=>radio.playing?radio.pause():void radio.play()} aria-label={!radio.isLive?'Station currently off air':radio.playing?'Pause':'Play'}>{radio.playing?<Pause size={25} fill="currentColor"/>:<Play size={25} fill="currentColor"/>}</button><span>{radio.playing?'YOU ARE LISTENING':radio.isLive?'PRESS PLAY TO LISTEN':'THE STATION IS CURRENTLY OFF AIR'}</span></div>
    {radio.isLive&&radio.status==='failed'&&<button className="listen-room-retry" type="button" onClick={()=>void radio.retry()}><Radio size={15}/> Retry connection</button>}
    <div className="listen-room-tools">
     <div className="listen-room-volume"><button type="button" onClick={radio.toggleMute} aria-label={radio.muted?'Unmute':'Mute'}>{radio.muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button><input aria-label="Volume" type="range" min="0" max="1" step=".05" value={radio.volume} onChange={e=>radio.setVolume(Number(e.target.value))}/><small>{Math.round(radio.volume*100)}%</small></div>
     <label><Timer size={16}/><select aria-label="Sleep timer" defaultValue="" onChange={e=>radio.setSleepTimer(e.target.value?Number(e.target.value):null)}><option value="">Sleep timer</option>{[15,30,45,60,90].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label>
     <button type="button" onClick={()=>void radio.share()}><Share2 size={16}/> Share <ArrowUpRight size={14}/></button>
    </div>
    <p className="listen-room-footnote"><Headphones size={14}/> A quiet space for worship, teaching and encouragement.</p>
   </div>
  </section>
  <div className="listen-room-bottom"><span>WORSHIP · TEACHING · ENCOURAGEMENT</span><span>IN HIS PRESENCE / THE BRIDE</span></div>
 </main>;
}
