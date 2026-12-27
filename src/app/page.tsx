'use client';

import { useEffect, useState } from 'react';
import { useRadio } from '@/components/RadioProvider';
import {
  ArrowDown, ArrowRight, BookOpen, CalendarDays, Headphones, Heart,
  Menu, Pause, Play, Radio, Share2, Sun, Moon, Timer, Volume2,
  VolumeX, X, Sparkles, Music2, Waves,
} from 'lucide-react';

const photos = {
  hero: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=2200&q=85',
  worship: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1400&q=85',
  bible: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=85',
  studio: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=85',
  gathering: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=85',
  sunrise: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1600&q=85',
};

export default function HomePage() {
  const radio = useRadio();
  const { playing, volume, muted, status, message, play, pause, setVolume, toggleMute, setSleepTimer, share, retry } = radio;
  const [menuOpen, setMenuOpen] = useState(false);
  const [light, setLight] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('bride-theme');
    const isLight = saved === 'light';
    setLight(isLight);
    document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
  }, []);

  function toggleTheme() {
    setLight((current) => {
      const next = !current;
      document.documentElement.dataset.theme = next ? 'light' : 'dark';
      window.localStorage.setItem('bride-theme', next ? 'light' : 'dark');
      return next;
    });
  }

  async function togglePlayback() {
    if (playing) pause();
    else await play();
  }

  return (
    <main className="bride-home">
      <header className="bride-header">
        <a className="bride-brand" href="#home" aria-label="The Bride Online Radio home">
          <span className="bride-brand-symbol"><Radio size={19}/></span>
          <span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span>
        </a>
        <nav className={menuOpen ? 'bride-nav open' : 'bride-nav'} aria-label="Main navigation">
          <a href="#listen" onClick={() => setMenuOpen(false)}>Listen live</a>
          <a href="#discover" onClick={() => setMenuOpen(false)}>Discover</a>
          <a href="#scripture" onClick={() => setMenuOpen(false)}>Scripture</a>
          <a href="#community" onClick={() => setMenuOpen(false)}>Community</a>
        </nav>
        <div className="bride-header-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'}>{light ? <Moon size={17}/> : <Sun size={17}/>}</button>
          <a className="header-listen" href="#listen">Listen now <ArrowRight size={15}/></a>
          <button className="mobile-menu" type="button" onClick={() => setMenuOpen((v) => !v)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button>
        </div>
      </header>

      <section className="bride-hero" id="home" style={{ backgroundImage: `linear-gradient(90deg,rgba(9,13,15,.88) 0%,rgba(14,17,18,.53) 48%,rgba(18,18,16,.12) 100%),linear-gradient(0deg,rgba(9,12,13,.62),transparent 58%),url("${photos.hero}")` }}>
        <div className="hero-orb hero-orb-one"/><div className="hero-orb hero-orb-two"/>
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="overline"><span/> FAITH • WORSHIP • THE WORD</p>
            <h1>Make space<br/>for <em>His presence.</em></h1>
            <p className="hero-lede">A place to listen, reflect and draw closer to Christ — wherever life takes you.</p>
            <div className="hero-buttons">
              <a className="gold-button" href="#listen"><Play size={16} fill="currentColor"/> Listen live</a>
              <a className="hero-text-link" href="#discover">Explore the experience <ArrowDown size={15}/></a>
            </div>
          </div>
          <div className="hero-bottomline"><span><Waves size={14}/> THE BRIDE ONLINE RADIO</span><span>GHANA · LISTEN EVERYWHERE</span></div>
        </div>
      </section>

      <div className="quick-strip" aria-label="Explore">
        <a href="#listen"><Headphones size={16}/> Live radio</a>
        <a href="#scripture"><BookOpen size={16}/> Scripture</a>
        <a href="#sermons"><Music2 size={16}/> Messages</a>
        <a href="#community"><Heart size={16}/> Community</a>
      </div>

      <section className="listen-section bride-container" id="listen">
        <div className="section-intro-row">
          <div><p className="overline dark-overline">ON AIR · IN HIS PRESENCE</p><h2>A moment to <em>reconnect.</em></h2></div>
          <p>Worship, teaching and encouragement for the everyday journey of faith.</p>
        </div>
        <div className="live-card">
          <div className="live-photo" style={{ backgroundImage: `linear-gradient(0deg,rgba(8,11,12,.83),rgba(8,11,12,.08) 80%),url("${photos.worship}")` }}>
            <div className="live-tag"><i/> RADIO STREAM</div>
            <div className="live-photo-copy"><span>THE BRIDE RADIO</span><h3>Stay close<br/><em>to the sound.</em></h3></div>
          </div>
          <div className="live-controls">
            <div className="live-heading"><span><span className={playing ? 'signal-dot active' : 'signal-dot'}/>{playing ? 'STREAMING NOW' : 'LIVE RADIO'}</span><span className="live-status">{status.toUpperCase()}</span></div>
            <p className="station-label">THE BRIDE ONLINE RADIO</p>
            <h3>In His Presence</h3>
            <p className="live-description">A continuous place for worship, the Word and moments of spiritual reflection.</p>
            <div className="main-play-row">
              <button className="main-play" type="button" onClick={togglePlayback} aria-label={playing ? 'Pause radio' : 'Play radio'}>{playing ? <Pause size={23} fill="currentColor"/> : <Play size={23} fill="currentColor"/>}</button>
              <div className="stream-message" aria-live="polite"><strong>{playing ? 'You are listening' : status === 'offline' ? 'Stream unavailable' : 'Ready when you are'}</strong><small>{message}</small></div>
            </div>
            <div className="volume-row"><button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button><input aria-label="Volume" type="range" min="0" max="1" step=".05" value={volume} onChange={(e) => setVolume(Number(e.target.value))}/><small>{Math.round(volume * 100)}%</small></div>
            <div className="live-tools"><label><Timer size={14}/><select aria-label="Sleep timer" defaultValue="" onChange={(e) => setSleepTimer(e.target.value ? Number(e.target.value) : null)}><option value="">Sleep timer off</option><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">60 minutes</option></select></label><button type="button" onClick={() => void share()}><Share2 size={14}/> Share</button>{status === 'offline' && <button type="button" onClick={() => void retry()}>Retry</button>}</div>
          </div>
        </div>
      </section>

      <section className="discover-section" id="discover">
        <div className="bride-container">
          <div className="section-intro-row light-intro"><div><p className="overline">EXPLORE THE MINISTRY</p><h2>More than a <em>radio.</em></h2></div><p>Thoughtfully created spaces to listen, learn and stay connected.</p></div>
          <div className="photo-grid">
            <a className="photo-tile photo-bible" href="#scripture" style={{ backgroundImage: `linear-gradient(0deg,rgba(11,14,13,.88),rgba(11,14,13,.06) 82%),url("${photos.bible}")` }}><span className="tile-number">01 / THE WORD</span><div><BookOpen size={20}/><h3>Grow in<br/><em>the Word.</em></h3><span className="tile-link">Explore scripture <ArrowRight size={15}/></span></div></a>
            <a className="photo-tile photo-sermons" href="#sermons" style={{ backgroundImage: `linear-gradient(0deg,rgba(10,12,14,.9),rgba(10,12,14,.12) 82%),url("${photos.studio}")` }}><span className="tile-number">02 / TEACHING</span><div><Headphones size={20}/><h3>Listen. Learn.<br/><em>Be renewed.</em></h3><span className="tile-link">Discover messages <ArrowRight size={15}/></span></div></a>
            <a className="photo-tile photo-community" href="#community" style={{ backgroundImage: `linear-gradient(0deg,rgba(10,12,12,.9),rgba(10,12,12,.1) 82%),url("${photos.gathering}")` }}><span className="tile-number">03 / FELLOWSHIP</span><div><Heart size={20}/><h3>Faith is better<br/><em>together.</em></h3><span className="tile-link">Stay connected <ArrowRight size={15}/></span></div></a>
          </div>
        </div>
      </section>

      <section className="scripture-section" id="scripture" style={{ backgroundImage: `linear-gradient(90deg,rgba(245,239,224,.96),rgba(245,239,224,.84) 55%,rgba(245,239,224,.24)),url("${photos.sunrise}")` }}>
        <div className="scripture-inner"><p className="overline dark-overline"><Sparkles size={14}/> A DAILY PAUSE</p><h2>Let the Word<br/><em>shape your day.</em></h2><p>Make time for scripture, quiet reflection and a renewed focus on Christ.</p><a className="dark-button" href="#listen">Begin with a moment <ArrowRight size={15}/></a><small className="scripture-note">Daily scripture feature — content source to be configured.</small></div>
      </section>

      <section className="coming-section bride-container">
        <div className="coming-card" id="sermons"><div className="coming-icon"><Headphones size={22}/></div><div><p className="overline dark-overline">SERMON LIBRARY</p><h3>Messages to revisit.</h3><p>Recorded sermons and teaching sessions will appear here when the ministry archive is connected.</p></div><span className="coming-label">LIBRARY IN PROGRESS</span></div>
        <div className="coming-card" id="community"><div className="coming-icon"><CalendarDays size={22}/></div><div><p className="overline dark-overline">MINISTRY & COMMUNITY</p><h3>Stay connected.</h3><p>Upcoming events, ministry updates and community features will be added as verified details become available.</p></div><span className="coming-label">UPDATES IN PROGRESS</span></div>
      </section>

      <footer className="bride-footer"><a className="bride-brand" href="#home"><span className="bride-brand-symbol"><Radio size={19}/></span><span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span></a><p>Rooted in Christ. Shared with the world.</p><small>© {new Date().getFullYear()} The Bride Online Radio</small></footer>
    </main>
  );
}
