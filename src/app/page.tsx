import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { ArrowRight, ArrowUpRight, CalendarDays, Headphones, HeartHandshake, Mic2, Play, Users } from 'lucide-react';
type Sermon = { id: string; title: string; speaker: string | null; series: string | null; image_url: string | null };
type Programme = { id: string; title: string; description: string | null; day_of_week: number; start_time: string; end_time: string; host: string | null };
const fallbacks = ['https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1000&q=85','https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=85','https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85'];
const formatTime = (v: string) => new Date('1970-01-01T' + v + 'Z').toLocaleTimeString('en-GH', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
export const dynamic = 'force-dynamic';
export default async function HomePage() {
 let sermons: Sermon[] = [], schedule: Programme[] = [], live = false;
 try {
  const db = await createClient();
  const [s,p,b] = await Promise.all([
   db.from('sermons').select('id,title,description,speaker,series,image_url,published_at').eq('is_published',true).order('published_at',{ascending:false}).limit(3),
   db.from('programme_schedule').select('id,title,description,day_of_week,start_time,end_time,host').eq('is_published',true).order('start_time'),
   db.from('broadcast_settings').select('is_live,stream_url').eq('id',true).maybeSingle(),
  ]);
  sermons=(s.data||[]) as Sermon[]; schedule=(p.data||[]) as Programme[]; live=Boolean(b.data?.is_live&&b.data?.stream_url);
 } catch { /* Optional content never blocks listening. */ }
 const day = new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'Africa/Accra'}).format(new Date());
 const days: Record<string,number> = {Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
 const today = schedule.filter(x=>Number(x.day_of_week)===(days[day]??0));
 const now = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Africa/Accra'}).format(new Date());
 const current = today.find(x=>x.start_time.slice(0,5)<=now&&x.end_time.slice(0,5)>now);
 return <main className="art-home" data-experience="listening-room">
  <section className="art-hero" aria-labelledby="art-hero-title">
   <div className="art-hero-image" aria-hidden="true"/><div className="art-hero-grain" aria-hidden="true"/>
   <div className="art-hero-topline"><span>THE BRIDE / ONLINE RADIO</span><span>ACCRA · GHANA</span><span>01 — THE LISTENING ROOM</span></div>
   <div className="art-hero-stage"><div className="art-hero-copy">
    <p className="art-eyebrow"><i/> A FREQUENCY FOR THE SOUL</p>
    <h1 id="art-hero-title">Sound<br/><em>becomes</em><br/>stillness.</h1>
    <p className="art-hero-description">A place to pause. A place to listen. Worship, teaching and encouragement — carried on one frequency.</p>
    <div className="art-hero-actions"><Link href="/listen" className="art-primary-action"><span><Play size={15} fill="currentColor"/></span>Enter the listening room<ArrowUpRight size={17}/></Link><span className="art-live-note"><i className={live?'is-live':''}/>{live?'ON AIR NOW':'RADIO READY'}</span></div>
   </div>
   <div className="art-sound-sculpture" role="img" aria-label="Abstract sound sculpture formed by concentric rings and a glowing centre">
    <div className="art-orbit art-orbit-one"/><div className="art-orbit art-orbit-two"/><div className="art-orbit art-orbit-three"/>
    <div className="art-orb-core"><span>IN<br/>HIS<br/>PRESENCE</span></div>
    <svg viewBox="0 0 520 520" aria-hidden="true"><defs><linearGradient id="sonic-line" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff6847"/><stop offset="1" stopColor="#ffb39c"/></linearGradient></defs><circle cx="260" cy="260" r="226" fill="none" stroke="url(#sonic-line)" strokeWidth="1.2" strokeDasharray="2 9"/><circle cx="260" cy="260" r="184" fill="none" stroke="currentColor" strokeOpacity=".35"/><path d="M260 28 C380 28 492 140 492 260 S380 492 260 492 28 380 28 260 140 28 260 28Z" fill="none" stroke="url(#sonic-line)" strokeWidth="2" strokeDasharray="1 15"/><path d="M66 260h70l15-30 22 64 25-105 30 146 25-92 23 39 22-22 28 0h118" fill="none" stroke="url(#sonic-line)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    <span className="art-sculpture-caption">A SOUND / A STILLNESS / A SPACE</span>
   </div></div>
   <div className="art-hero-bottom"><span>WORSHIP · TEACHING · ENCOURAGEMENT</span><span>SCROLL TO EXPLORE ↓</span><span>IN HIS PRESENCE</span></div>
  </section>
  <section className="art-frequency" aria-labelledby="frequency-title">
   <div className="art-section-index"><span>02 / THE FREQUENCY</span><span>LIVE FROM GHANA</span></div>
   <div className="art-frequency-main"><div><p className="art-eyebrow">A MOMENT TO TUNE IN</p><h2 id="frequency-title">The frequency<br/><em>today.</em></h2><p className="art-frequency-copy">Make space for the word, for worship, and for a quieter moment in your day.</p><Link href="/schedule" className="art-underlined-link">Explore the programme <ArrowRight size={16}/></Link></div>
    <div className="art-programme-panel"><div className="art-programme-status"><span><i className={live?'is-live':''}/>{live?'ON AIR':'STATION STATUS'}</span><span>GHANA · GMT</span></div>
     <div className="art-current-programme"><small>NOW / CURRENT PROGRAMME</small><strong>{current?.title||'In His Presence'}</strong><span>{current?`${formatTime(current.start_time)} — ${formatTime(current.end_time)}${current.host?' · '+current.host:''}`:'A space for worship, teaching and encouragement.'}</span></div>
     <div className="art-programme-list">{today.length?today.slice(0,3).map((p,i)=><div className="art-programme-row" key={p.id}><span>0{i+1}</span><time>{formatTime(p.start_time)}</time><strong>{p.title}</strong><small>{p.host||p.description||'The Bride Online Radio'}</small></div>):<p className="art-empty-note">No programmes have been published for today. Check the full timetable for updates.</p>}</div>
     <Link href="/listen" className="art-panel-action"><Headphones size={16}/> Listen to In His Presence <ArrowUpRight size={16}/></Link>
    </div></div>
  </section>
  <section className="art-messages" aria-labelledby="messages-title">
   <div className="art-section-index"><span>03 / THE ARCHIVE</span><span>WORDS THAT STAY WITH YOU</span></div>
   <div className="art-messages-heading"><div><p className="art-eyebrow">LISTEN AGAIN</p><h2 id="messages-title">Keep what<br/><em>speaks to you.</em></h2></div><Link href="/sermons" className="art-underlined-link">Enter the archive <ArrowRight size={16}/></Link></div>
   {sermons.length?<div className="art-message-grid">{sermons.map((s,i)=><Link href="/sermons" className={`art-message art-message-${i+1}`} key={s.id}><div className="art-message-image"><Image src={s.image_url||fallbacks[i%fallbacks.length]} alt="" width={1000} height={700} unoptimized loading="lazy"/><span><Play size={17} fill="currentColor"/></span></div><div className="art-message-meta"><span>{s.series||'MESSAGE'}</span><span>0{i+1}</span></div><h3>{s.title}</h3><p>{s.speaker||'The Bride Online Radio'}</p></Link>)}</div>:<div className="art-archive-empty"><Mic2 size={22}/><div><strong>The message archive is being prepared.</strong><p>Published teaching will appear here when the ministry team adds it.</p></div><Link href="/sermons" aria-label="Open messages archive"><ArrowUpRight size={18}/></Link></div>}
  </section>
  <section className="art-gathering"><div className="art-gathering-art" aria-hidden="true"><span>THE<br/>BRIDE</span><i/><b/></div><div className="art-gathering-copy"><p className="art-eyebrow">04 / BEYOND THE BROADCAST</p><h2>Faith is also<br/><em>something we share.</em></h2><p>Find community, share a prayer request, and stay connected with the life of the ministry.</p><div className="art-gathering-links"><Link href="/community"><Users size={18}/><span><strong>Community</strong><small>Connect and encourage one another</small></span><ArrowUpRight size={16}/></Link><Link href="/prayer"><HeartHandshake size={18}/><span><strong>Prayer</strong><small>Share a request with the ministry</small></span><ArrowUpRight size={16}/></Link><Link href="/events"><CalendarDays size={18}/><span><strong>Gatherings</strong><small>See what is coming up</small></span><ArrowUpRight size={16}/></Link></div></div></section>
  <footer className="art-footer"><Link href="/" className="art-footer-brand">THE BRIDE <span>ONLINE RADIO</span></Link><span>IN HIS PRESENCE · GHANA</span><Link href="/more">All destinations <ArrowRight size={15}/></Link></footer>
 </main>;
}
