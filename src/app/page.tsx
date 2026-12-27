'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen, CalendarDays, Headphones, HeartHandshake, MessageCircle, Pause, Play, Radio, Users } from 'lucide-react';
import { useRadio } from '@/components/RadioProvider';

const images = {
  hero: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=2200&q=88',
  bible: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1100&q=85',
  sermons: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1100&q=85',
  prayer: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1100&q=85',
};

export default function HomePage() {
  const radio = useRadio();
  const playing = radio.playing;
  return (
    <main className="br-home-modern">
      <section className="modern-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(9,17,17,.88) 0%,rgba(9,17,17,.58) 48%,rgba(9,17,17,.12) 100%),linear-gradient(0deg,rgba(9,17,17,.46),transparent 45%),url("${images.hero}")` }}>
        <div className="modern-hero-inner">
          <div className="modern-eyebrow"><span /> THE BRIDE ONLINE RADIO <span className="eyebrow-rule" /></div>
          <h1>A place to pause.<br /><em>A place to grow.</em></h1>
          <p>Worship, Scripture and thoughtful teaching for every part of your walk with God.</p>
          <div className="modern-hero-actions">
            <Link href="/listen" className="modern-button modern-button-light"><Headphones size={17}/> Listen live <ArrowRight size={16}/></Link>
            <Link href="/bible" className="modern-text-link">Open the Bible <ArrowRight size={16}/></Link>
          </div>
        </div>
        <div className="modern-hero-meta"><span>FAITH · WORSHIP · THE WORD</span><span>GHANA · ONLINE MINISTRY</span></div>
      </section>

      <section className="modern-now-playing">
        <div className="now-playing-art" style={{ backgroundImage: `linear-gradient(0deg,rgba(8,16,16,.72),rgba(8,16,16,.06)),url("${images.hero}")` }}>
          <span className="photo-label"><i className={radio.isLive ? 'live-dot live-dot-on' : 'live-dot'} /> {radio.isLive ? 'ON AIR' : 'RADIO'}</span>
          <div><small>THE BRIDE ONLINE RADIO PRESENTS</small><h2>In His<br/><em>Presence.</em></h2></div>
        </div>
        <div className="now-playing-info">
          <div className="section-eyebrow">LISTEN ANYWHERE</div>
          <h2>Stay in the moment.</h2>
          <p>Make room for worship and encouragement throughout your day. Your station is always within reach.</p>
          <div className="now-playing-control">
            <button className="round-play" type="button" onClick={() => playing ? radio.pause() : void radio.play()} aria-label={playing ? 'Pause radio' : 'Play radio'}>{playing ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}</button>
            <div><strong>{playing ? 'You’re listening live' : 'In His Presence'}</strong><small>{radio.message}</small></div>
            <Link href="/listen" aria-label="Open full radio player" className="circle-arrow"><ArrowRight size={18}/></Link>
          </div>
        </div>
      </section>

      <section className="modern-explore">
        <div className="modern-section-heading">
          <div><div className="section-eyebrow">FIND YOUR NEXT MOMENT</div><h2>Explore the ministry.</h2></div>
          <p>Thoughtful spaces for listening, learning and staying connected.</p>
        </div>
        <div className="modern-feature-grid">
          <Link href="/bible" className="modern-feature-card feature-large" style={{ backgroundImage: `linear-gradient(0deg,rgba(8,14,13,.88),rgba(8,14,13,.02) 75%),url("${images.bible}")` }}>
            <span className="feature-index">01 / SCRIPTURE</span><div><BookOpen size={21}/><h3>Spend time<br/>in the Word.</h3><span className="feature-action">Read the Bible <ArrowRight size={15}/></span></div>
          </Link>
          <Link href="/sermons" className="modern-feature-card" style={{ backgroundImage: `linear-gradient(0deg,rgba(8,14,13,.88),rgba(8,14,13,.02) 75%),url("${images.sermons}")` }}>
            <span className="feature-index">02 / TEACHING</span><div><Radio size={20}/><h3>Messages worth<br/>returning to.</h3><span className="feature-action">Browse sermons <ArrowRight size={15}/></span></div>
          </Link>
          <Link href="/prayer" className="modern-feature-card" style={{ backgroundImage: `linear-gradient(0deg,rgba(8,14,13,.88),rgba(8,14,13,.02) 75%),url("${images.prayer}")` }}>
            <span className="feature-index">03 / PRAYER</span><div><HeartHandshake size={20}/><h3>There is room<br/>to be heard.</h3><span className="feature-action">Share a request <ArrowRight size={15}/></span></div>
          </Link>
        </div>
      </section>

      <section className="modern-community">
        <div className="community-copy"><div className="section-eyebrow">LIFE TOGETHER</div><h2>Faith is lived<br/><em>in community.</em></h2><p>Keep up with ministry programmes, upcoming gatherings and stories shared by the community.</p><Link href="/more" className="modern-button modern-button-outline">Explore all sections <ArrowRight size={16}/></Link></div>
        <div className="community-links">
          <Link href="/schedule"><span className="community-icon"><CalendarDays size={19}/></span><span><strong>Programme schedule</strong><small>Know what’s coming on air</small></span><ArrowRight size={17}/></Link>
          <Link href="/events"><span className="community-icon"><Users size={19}/></span><span><strong>Events & gatherings</strong><small>Find a place to connect</small></span><ArrowRight size={17}/></Link>
          <Link href="/announcements"><span className="community-icon"><Radio size={19}/></span><span><strong>Ministry updates</strong><small>Read the latest announcements</small></span><ArrowRight size={17}/></Link>
          <Link href="/community"><span className="community-icon"><MessageCircle size={19}/></span><span><strong>Community stories</strong><small>Share encouragement and testimony</small></span><ArrowRight size={17}/></Link>
        </div>
      </section>

      <footer className="modern-footer"><Link href="/" className="footer-brand">THE BRIDE <span>ONLINE RADIO</span></Link><span>In His Presence</span><Link href="/about">About the ministry <ArrowRight size={14}/></Link></footer>
    </main>
  );
}
