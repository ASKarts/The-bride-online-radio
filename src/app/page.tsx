'use client';

import { useState } from 'react';
import { useRadio } from '@/components/RadioProvider';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Headphones,
  Heart,
  Menu,
  Pause,
  Play,
  Radio,
  Volume2,
  VolumeX,
  Share2,
  Timer,
  X,
} from 'lucide-react';

export default function HomePage() {
  const radio = useRadio();
  const { streamUrl, playing, volume, muted, status, message, play, pause, setVolume, toggleMute, setSleepTimer, share, retry } = radio;
  const [menuOpen, setMenuOpen] = useState(false);

  async function togglePlayback() {
    if (playing) pause();
    else await play();
  }

  function changeVolume(value: number) {
    setVolume(value);
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="The Bride Online Radio home">
          <span className="brand-mark"><Radio size={21} strokeWidth={1.7} /></span>
          <span className="brand-copy">
            <strong>THE BRIDE</strong>
            <small>ONLINE RADIO</small>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#listen" onClick={() => setMenuOpen(false)}>Listen</a>
          <a href="#ministry" onClick={() => setMenuOpen(false)}>Our ministry</a>
          <a href="#discover" onClick={() => setMenuOpen(false)}>Discover</a>
          <a className="nav-cta" href="#listen" onClick={() => setMenuOpen(false)}>
            Tune in <ArrowUpRight size={15} />
          </a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-image" role="img" aria-label="Warmly lit worship space" />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow"><span className="eyebrow-line" /> FAITH. WORSHIP. COMMUNITY.</p>
          <h1>A space to pause.<br />A place to <em>draw closer.</em></h1>
          <p className="hero-description">
            Sound that lifts the heart, words that renew the mind, and a ministry
            that points every moment back to Christ.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#listen">
              Explore the radio <ArrowUpRight size={17} />
            </a>
            <a className="text-link" href="#ministry">Discover our ministry <ArrowDownRight size={16} /></a>
          </div>
        </div>
        <div className="hero-caption">
          <span>01 / A MOMENT OF STILLNESS</span>
          <span>LISTEN WITH PURPOSE</span>
        </div>
      </section>

      <section className="listen-section section-wrap" id="listen">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR SOUNDTRACK OF FAITH</p>
            <h2>Make room for <em>His presence.</em></h2>
          </div>
          <p className="section-intro">
            Wherever the day takes you, take a moment to listen, reflect and reconnect.
          </p>
        </div>

        <div className="radio-panel">
          <div className="radio-art">
            <div className="radio-art-overlay" />
            <div className="radio-art-label"><span className="live-indicator" /> THE BRIDE RADIO</div>
            <div className="radio-art-title">A sound<br /><em>that brings<br />you closer.</em></div>
            <span className="radio-art-index">LIVE AUDIO · 24/7 WHEN SCHEDULED</span>
          </div>
          <div className="player-content">
            <div className="player-topline">
              <span className="player-kicker"><Headphones size={15} /> NOW LISTENING</span>
              <span className="player-state">{playing ? 'ON AIR' : status === 'buffering' || status === 'connecting' ? 'CONNECTING' : 'RADIO PLAYER'}</span>
            </div>
            <h3>Live radio</h3>
            <p className="player-description">
              Worship, teaching and encouragement for the everyday journey of faith.
            </p>
            <div className="player-controls">
              <button
                className="play-button"
                type="button"
                onClick={togglePlayback}
                aria-label={playing ? 'Pause live radio' : 'Play live radio'}
              >
                {playing ? <Pause size={23} fill="currentColor" /> : <Play size={23} fill="currentColor" />}
              </button>
              <div className="player-status" aria-live="polite">
                <strong>{playing ? 'Streaming now' : status === 'offline' ? 'Stream unavailable' : 'In your own time'}</strong>
                <span>{message}</span>
              </div>
            </div>
            <div className="volume-control">
              <button type="button" className="player-utility" onClick={toggleMute} aria-label={muted ? 'Unmute radio' : 'Mute radio'}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(event) => changeVolume(Number(event.target.value))}
                aria-label="Radio volume"
              />
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <div className="radio-utilities">
              <label><Timer size={15}/> Sleep timer
                <select aria-label="Sleep timer" defaultValue="" onChange={(event) => setSleepTimer(event.target.value ? Number(event.target.value) : null)}>
                  <option value="">Off</option><option value="15">15 min</option><option value="30">30 min</option><option value="60">60 min</option>
                </select>
              </label>
              <button type="button" onClick={() => void share()}><Share2 size={15}/> Share radio</button>
              {status === 'offline' && <button type="button" onClick={() => void retry()}>Retry stream</button>}
            </div>
            <p className="player-note">Streaming availability depends on the configured broadcast source.</p>
          </div>
        </div>
      </section>

      <section className="ministry-section" id="ministry">
        <div className="section-wrap ministry-grid">
          <div className="ministry-copy">
            <p className="eyebrow">MORE THAN A RADIO</p>
            <h2>Faith for the<br /><em>whole journey.</em></h2>
            <p>
              The Bride is a digital ministry created to make Christian audio,
              biblical encouragement and meaningful connection easier to access.
            </p>
            <a className="text-link" href="#discover">Explore the experience <ArrowUpRight size={16} /></a>
          </div>
          <div className="ministry-cards" id="discover">
            <article className="ministry-card">
              <span className="card-icon"><Headphones size={20} /></span>
              <span className="card-number">01</span>
              <h3>Listen</h3>
              <p>Make space for worship, teaching and uplifting audio.</p>
            </article>
            <article className="ministry-card">
              <span className="card-icon"><BookOpen size={20} /></span>
              <span className="card-number">02</span>
              <h3>Grow</h3>
              <p>Build a deeper, more consistent walk through the Word.</p>
            </article>
            <article className="ministry-card">
              <span className="card-icon"><Heart size={20} /></span>
              <span className="card-number">03</span>
              <h3>Connect</h3>
              <p>Stay close to ministry updates and opportunities to take part.</p>
            </article>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark"><Radio size={20} /></span>
          <span className="brand-copy"><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span>
        </a>
        <p>Rooted in Christ. Shared with the world.</p>
        <span className="footer-credit">© {new Date().getFullYear()} The Bride Online Radio</span>
      </footer>
    </main>
  );
}
