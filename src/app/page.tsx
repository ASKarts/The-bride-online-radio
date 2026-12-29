import Link from 'next/link';
import Image from 'next/image';
import DecodeHeadline from '@/components/DecodeHeadline';
import AmbientWebGL from '@/components/AmbientWebGL';
import { createClient } from '@/lib/supabase/server';
import { CalendarDays, Headphones, Radio, HeartHandshake, ArrowRight, Play, Clock3, Users, Gift } from 'lucide-react';

type HomeSermonRow={id:string;title:string;speaker:string|null;series:string|null;image_url:string|null};
type HomeScheduleRow={id:string;title:string;description:string|null;day_of_week:number;start_time:string;end_time:string;host:string|null};
const heroPhoto='https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1800&q=88';
const actions=[{href:'/listen',label:'Radio',Icon:Headphones},{href:'/sermons',label:'Sermons',Icon:Radio},{href:'/prayer',label:'Prayer',Icon:HeartHandshake},{href:'/events',label:'Events',Icon:CalendarDays}];
const fallbackPhotos=['https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&q=85','https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=85','https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=85'];
function formatTime(value:string){return new Date('1970-01-01T'+value+'Z').toLocaleTimeString('en-GH',{hour:'numeric',minute:'2-digit',timeZone:'UTC'});}
export const dynamic='force-dynamic';
export default async function HomePage(){
 let sermons:HomeSermonRow[]=[];let schedule:HomeScheduleRow[]=[];let broadcastLive=false;
 try{const db=await createClient();const [sermonResult,scheduleResult,broadcastResult]=await Promise.all([
  db.from('sermons').select('id,title,description,speaker,series,image_url,published_at').eq('is_published',true).order('published_at',{ascending:false}).limit(6),
  db.from('programme_schedule').select('id,title,description,day_of_week,start_time,end_time,host').eq('is_published',true).order('start_time'),
  db.from('broadcast_settings').select('is_live,stream_url').eq('id',true).maybeSingle()
 ]);sermons=(sermonResult.data||[]) as HomeSermonRow[];schedule=(scheduleResult.data||[]) as HomeScheduleRow[];broadcastLive=Boolean(broadcastResult.data?.is_live&&broadcastResult.data?.stream_url)}catch{}
 const dayLabel=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'Africa/Accra'}).format(new Date());
 const dayMap:Record<string,number>={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
 const ghDay=dayMap[dayLabel]??0;
 const todays=schedule.filter(row=>Number(row.day_of_week)===ghDay);
 const ghTime=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Africa/Accra'}).format(new Date());
 const current=todays.find(row=>String(row.start_time).slice(0,5)<=ghTime&&String(row.end_time).slice(0,5)>ghTime);
 return <main className="home-redesign">
  <section className="home-hero" style={{backgroundImage:'linear-gradient(0deg,rgba(15,19,16,.88) 0%,rgba(15,19,16,.38) 46%,rgba(15,19,16,.06) 100%),url("'+heroPhoto+'")'}}>
   <AmbientWebGL/>
   <div className="hero-content"><div className="live-label">{broadcastLive&&<i/>}{broadcastLive?'LIVE RADIO':'ONLINE RADIO'} <span>·</span> THE BRIDE ONLINE</div><h1>In His<br/><em><DecodeHeadline text="Presence."/></em></h1><p>Worship that draws you closer. Teaching that stays with you.</p><Link href="/listen" className="primary-pill"><Play size={17} fill="currentColor"/> {broadcastLive?'Listen Live':'Listen to Radio'} <ArrowRight size={17}/></Link></div>
   <div className="hero-caption"><span>WORSHIP · TEACHING · COMMUNITY</span><span>GHANA · BROADCASTING ONLINE</span></div>
  </section>
  <section className="quick-actions" aria-label="Explore"><div className="quick-actions-grid">{actions.map(({href,label,Icon})=><Link href={href} key={href} className="quick-action"><span><Icon size={21}/></span><small>{label}</small></Link>)}</div></section>
  <section className="home-section sermons-section"><div className="section-top"><div><span className="section-kicker">LISTEN & GROW</span><h2>Latest sermons</h2></div><Link href="/sermons">View all <ArrowRight size={16}/></Link></div>
   {sermons.length?<div className="sermon-rail">{sermons.map((sermon,i)=><Link href="/sermons" className="sermon-card" key={sermon.id}><Image src={sermon.image_url||fallbackPhotos[i%fallbackPhotos.length]} alt="" width={900} height={600} unoptimized loading="lazy"/><span className="sermon-card-play"><Play size={16} fill="currentColor"/></span><div><small>{sermon.speaker||sermon.series||'SERMON LIBRARY'}</small><h3>{sermon.title}</h3><span>Open message library <ArrowRight size={14}/></span></div></Link>)}</div>:<div className="schedule-empty"><Radio size={20}/><div><strong>The sermon library is being prepared</strong><p>Published messages will appear here as soon as they are added by the ministry team.</p></div><Link href="/sermons" aria-label="Open sermon library"><ArrowRight size={18}/></Link></div>}
  </section>
  <section className="home-section schedule-section"><div className="section-top"><div><span className="section-kicker">ON AIR · GHANA TIME</span><h2>Today’s schedule</h2></div><Link href="/schedule">Full schedule <ArrowRight size={16}/></Link></div>
   {todays.length?<div className="schedule-timeline">{todays.map(item=><article key={item.id} className={current?.id===item.id?'schedule-row current':'schedule-row'}><span className="schedule-time">{formatTime(item.start_time)}</span><span className="schedule-track"><i/></span><div><strong>{item.title}</strong><p>{item.host?'With '+item.host:(item.description||'The Bride Online Radio')}</p></div>{current?.id===item.id&&<span className="schedule-live">NOW</span>}</article>)}</div>:<div className="schedule-empty"><Clock3 size={20}/><div><strong>No programmes listed for today</strong><p>The ministry’s published broadcast timetable will appear here.</p></div><Link href="/schedule" aria-label="Open schedule"><ArrowRight size={18}/></Link></div>}
  </section>
  <section className="daily-verse daily-verse-feature" aria-labelledby="bride-verse-heading" data-testid="daily-verse" data-verse-reference="Revelation 22:16" style={{backgroundImage:'linear-gradient(90deg,rgba(8,15,14,.88),rgba(8,15,14,.54) 58%,rgba(8,15,14,.16)),url("https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=2200&q=90")'}}><span className="section-kicker" id="bride-verse-heading">THE WORD · REVELATION</span><blockquote><strong>“I Jesus have sent mine angel to testify unto you these things in the churches. I am the root and the offspring of David, and the bright and morning star.”</strong></blockquote><div className="verse-foot"><strong>Revelation 22:16</strong><span>King James Version</span></div></section>
  <section className="founder-banner"><div className="founder-image" role="img" aria-label="Worship gathering"/><div><span className="section-kicker">THE VISION BEHIND THE VOICE</span><h2>A ministry with a message.</h2><p>Discover the heart, leadership and mission of The Bride of Christ.</p><Link href="/about">Meet the ministry <ArrowRight size={16}/></Link></div></section>
  <section className="home-bottom-cards"><Link href="/giving" className="bottom-feature give-feature"><span><Gift size={22}/></span><div><small>PARTNER WITH THE MINISTRY</small><h3>Give</h3><p>Support the work and its mission.</p></div><ArrowRight size={18}/></Link><Link href="/events" className="bottom-feature events-feature"><span><Users size={22}/></span><div><small>COME TOGETHER</small><h3>Events</h3><p>Find upcoming gatherings.</p></div><ArrowRight size={18}/></Link></section>
  <footer className="redesign-footer"><strong>THE BRIDE <span>ONLINE RADIO</span></strong><small>In His Presence · A digital ministry</small></footer>
 </main>
}
