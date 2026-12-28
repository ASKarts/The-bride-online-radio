'use client';
import {useRadio} from '@/components/RadioProvider';
import {Play,Pause,Volume2,VolumeX,Timer,Share2,ArrowLeft,Radio} from 'lucide-react';
import Link from 'next/link';
import type {CSSProperties} from 'react';
export default function ListenPage(){const r=useRadio();const bars=Array.from({length:42},(_,i)=>8+((i*19)%30));return <main className="player-screen">
 <div className="player-topbar"><Link href="/" aria-label="Back home"><ArrowLeft size={20}/></Link><span>THE BRIDE ONLINE RADIO</span><span className="player-live">{!r.isLive?'OFF AIR':r.status==='failed'?'STREAM ISSUE':'ON AIR'}</span></div>
 <div className="player-main"><div className="player-art-wrap"><div className="player-art" style={{backgroundImage:'url(https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1000&q=88)'}}><span><Radio size={22}/> THE BRIDE</span></div></div><div className="player-title"><span>NOW BROADCASTING</span><h1>In His Presence</h1><p aria-live="polite">{r.message}</p></div>
 <div className={r.playing?'player-wave active':'player-wave'} aria-hidden="true">{bars.map((h,i)=><i key={i} style={{'--h':h+'px'} as CSSProperties}/>)}</div>
 <button className="player-big-button" disabled={!r.isLive} onClick={()=>r.playing?r.pause():void r.play()} aria-label={!r.isLive?'Station currently off air':r.playing?'Pause':'Play'}>{r.playing?<Pause size={32} fill="currentColor"/>:<Play size={32} fill="currentColor"/>}</button>
 {r.isLive&&r.status==='failed'&&<button className="player-retry-button" type="button" onClick={()=>void r.retry()}><Radio size={16}/> Retry connection</button>}
 {r.isLive&&r.status==='failed'&&<button className="player-retry-button" type="button" onClick={()=>void r.retry()}><Radio size={16}/> Retry connection</button>}
 <div className="player-tools"><div className="player-volume"><button onClick={r.toggleMute} aria-label={r.muted?'Unmute':'Mute'}>{r.muted?<VolumeX size={19}/>:<Volume2 size={19}/>}</button><input aria-label="Volume" type="range" min="0" max="1" step=".05" value={r.volume} onChange={e=>r.setVolume(Number(e.target.value))}/><small>{Math.round(r.volume*100)}%</small></div><label><Timer size={17}/><select aria-label="Sleep timer" defaultValue="" onChange={e=>r.setSleepTimer(e.target.value?Number(e.target.value):null)}><option value="">Sleep timer</option>{[15,30,45,60,90].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label><button onClick={()=>void r.share()}><Share2 size={17}/> Share</button></div>
 </div></main>}
