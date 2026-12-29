'use client';
import {useRadio} from '@/components/RadioProvider';
import {Play,Pause,Volume2,VolumeX,Timer,Share2,Radio,Headphones} from 'lucide-react';
import type {CSSProperties} from 'react';

const waveHeights=Array.from({length:56},(_,i)=>9+Math.round((Math.sin(i*.71)+1)*13)+((i*7)%9));

export default function ListenPage(){
 const r=useRadio();
 return <main className="player-screen">
  <div className="player-main">
   <div className="player-art-wrap">
    <div className="player-art" role="img" aria-label="The Bride Online Radio worship broadcast artwork" style={{backgroundImage:'url(https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=3200&q=100)'}}>
     <span><Radio size={22}/> THE BRIDE</span>
    </div>
   </div>
   <div className="player-title">
    <span className="player-kicker"><i aria-hidden="true"/> NOW BROADCASTING</span>
    <h1>In His Presence</h1>
    <p aria-live="polite">{r.message}</p>
   </div>
   <section className={r.playing?'player-wave active':'player-wave'} aria-label={r.playing?'Live audio visualiser active':'Audio visualiser waiting for playback'} role="img">
    <div className="player-wave-label"><span>LIVE SIGNAL</span><span>{r.playing?'PLAYING':r.status==='connecting'?'CONNECTING':'STANDBY'}</span></div>
    <div className="player-wave-bars" aria-hidden="true">{waveHeights.map((h,i)=><i key={i} style={{'--h':h+'px','--wave-index':i} as CSSProperties}/>)}</div>
   </section>
   <div className="player-primary-control">
    <button className="player-big-button" disabled={!r.isLive} onClick={()=>r.playing?r.pause():void r.play()} aria-label={!r.isLive?'Station currently off air':r.playing?'Pause':'Play'}>{r.playing?<Pause size={30} fill="currentColor"/>:<Play size={30} fill="currentColor"/>}</button>
    <span>{r.playing?'YOU ARE LISTENING LIVE':r.isLive?'TAP TO LISTEN':'BROADCAST CURRENTLY UNAVAILABLE'}</span>
   </div>
   {r.isLive&&r.status==='failed'&&<button className="player-retry-button" type="button" onClick={()=>void r.retry()}><Radio size={16}/> Retry connection</button>}
   <div className="player-tools">
    <div className="player-volume"><button onClick={r.toggleMute} aria-label={r.muted?'Unmute':'Mute'}>{r.muted?<VolumeX size={19}/>:<Volume2 size={19}/>}</button><input aria-label="Volume" type="range" min="0" max="1" step=".05" value={r.volume} onChange={e=>r.setVolume(Number(e.target.value))}/><small>{Math.round(r.volume*100)}%</small></div>
    <label><Timer size={17}/><select aria-label="Sleep timer" defaultValue="" onChange={e=>r.setSleepTimer(e.target.value?Number(e.target.value):null)}><option value="">Sleep timer</option>{[15,30,45,60,90].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label>
    <button onClick={()=>void r.share()}><Share2 size={17}/> Share</button>
   </div>
   <p className="player-footnote"><Headphones size={14}/> A quiet space for worship, teaching and encouragement.</p>
  </div>
 </main>;
}