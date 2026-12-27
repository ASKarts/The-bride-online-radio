'use client';

import Link from 'next/link';
import { CalendarDays, Headphones, Radio, HeartHandshake, ArrowRight, Play, Pause, Share2, Clock3, Users, Gift } from 'lucide-react';
import { useRadio } from '@/components/RadioProvider';

const heroPhoto='https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1800&q=88';
const sermonPhotos=[
 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&q=85',
 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=85',
 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=85'
];
const actions=[{href:'/listen',label:'Radio',Icon:Headphones},{href:'/sermons',label:'Sermons',Icon:Radio},{href:'/prayer',label:'Prayer',Icon:HeartHandshake},{href:'/events',label:'Events',Icon:CalendarDays}];
export default function HomePage(){
 const radio=useRadio();
 const shareVerse=async()=>{const text='“Be still, and know that I am God.” — Psalm 46:10';if(navigator.share)await navigator.share({title:'Verse of the day',text,url:location.href});else if(navigator.clipboard)await navigator.clipboard.writeText(text)};
 return <main className="home-redesign">
  <section className="home-hero" style={{backgroundImage:`linear-gradient(0deg,rgba(11,8,20,.94) 0%,rgba(11,8,20,.42) 46%,rgba(11,8,20,.08) 100%),url("${heroPhoto}")`}}>
   <div className="hero-content"><div className="live-label"><i/> LIVE RADIO <span>·</span> THE BRIDE ONLINE</div><h1>In His<br/><em>Presence.</em></h1><p>Worship that draws you closer. Teaching that stays with you.</p><Link href="/listen" className="primary-pill"><Play size={17} fill="currentColor"/> Listen Live <ArrowRight size={17}/></Link></div>
   <div className="hero-caption"><span>WORSHIP · THE WORD · COMMUNITY</span><span>GHANA · BROADCASTING ONLINE</span></div>
  </section>
  <section className="quick-actions" aria-label="Explore"><div className="quick-actions-grid">{actions.map(({href,label,Icon})=><Link href={href} key={href} className="quick-action"><span><Icon size={21}/></span><small>{label}</small></Link>)}</div></section>
  <section className="daily-verse"><div className="verse-kicker">A MOMENT IN THE WORD</div><blockquote>“Be still, and know that I am God.”</blockquote><div className="verse-foot"><span>PSALM 46:10</span><button onClick={()=>void shareVerse()} aria-label="Share verse"><Share2 size={17}/> Share</button></div></section>
  <section className="home-section sermons-section"><div className="section-top"><div><span className="section-kicker">LISTEN & GROW</span><h2>Latest sermons</h2></div><Link href="/sermons">View all <ArrowRight size={16}/></Link></div><div className="sermon-rail">{sermonPhotos.map((src,i)=><Link href="/sermons" className="sermon-card" key={src}><img src={src} alt="" loading="lazy"/><span className="sermon-card-play"><Play size={16} fill="currentColor"/></span><div><small>{['FEATURED MESSAGE','RECENT TEACHING','FROM THE ARCHIVE'][i]}</small><h3>{['Messages for the journey','Faith for everyday life','Worship and the Word'][i]}</h3><span>Explore the sermon library <ArrowRight size={14}/></span></div></Link>)}</div></section>
  <section className="home-section schedule-section"><div className="section-top"><div><span className="section-kicker">ON AIR</span><h2>Today’s schedule</h2></div><Link href="/schedule">Full schedule <ArrowRight size={16}/></Link></div><div className="schedule-empty"><Clock3 size={20}/><div><strong>Today’s programme timetable</strong><p>Published broadcast times will appear here when added by the ministry team.</p></div><Link href="/schedule" aria-label="Open schedule"><ArrowRight size={18}/></Link></div></section>
  <section className="founder-banner"><div className="founder-image" role="img" aria-label="Church worship gathering"/><div><span className="section-kicker">THE VISION BEHIND THE VOICE</span><h2>A ministry with a message.</h2><p>Discover the heart, leadership and mission of The Bride of Christ.</p><Link href="/about">Meet the ministry <ArrowRight size={16}/></Link></div></section>
  <section className="home-bottom-cards"><Link href="/giving" className="bottom-feature give-feature"><span><Gift size={22}/></span><div><small>PARTNER WITH THE MINISTRY</small><h3>Give</h3><p>Support the work and its mission.</p></div><ArrowRight size={18}/></Link><Link href="/events" className="bottom-feature events-feature"><span><Users size={22}/></span><div><small>COME TOGETHER</small><h3>Events</h3><p>Find upcoming gatherings.</p></div><ArrowRight size={18}/></Link></section>
  <footer className="redesign-footer"><strong>THE BRIDE <span>ONLINE RADIO</span></strong><small>In His Presence · A digital ministry</small></footer>
 </main>
}
