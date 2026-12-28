'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AudioLines, Headphones, Home, Menu, Moon, Pause, Play, Radio,
  Sun, Volume2, Waves, X, ArrowUpRight,
} from 'lucide-react';

type Section = 'Home' | 'In His Presence';

export default function HomePage() {
  const [section, setSection] = useState<Section>('Home');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [streamUrl, setStreamUrl] = useState('');
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('Checking stream availability…');
  const [volume, setVolume] = useState(0.8);
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('bride-theme');
    if (saved === 'light' || saved === 'dark') setTheme(saved);
    let alive = true;
    fetch('/api/broadcast', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!alive) return;
        if (typeof data?.streamUrl === 'string' && data.streamUrl.trim()) {
          setStreamUrl(data.streamUrl);
          setStatus('The stream is ready when you are.');
        } else {
          setStatus('The stream is not configured yet.');
        }
      })
      .catch(() => { if (alive) setStatus('Stream details are temporarily unavailable.'); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setExpanded(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const choose = (next: Section) => {
    setSection(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty('--wipe-x', String(rect.left + rect.width / 2) + 'px');
    document.documentElement.style.setProperty('--wipe-y', String(rect.top + rect.height / 2) + 'px');
    const next = theme === 'dark' ? 'light' : 'dark';
    const update = () => {
      setTheme(next);
      localStorage.setItem('bride-theme', next);
    };
    const viewDocument = document as Document & { startViewTransition?: (callback: () => void) => unknown };
    if (viewDocument.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      viewDocument.startViewTransition(update);
    } else {
      update();
    }
  };

  const togglePlay = async () => {
    if (!audio.current) return;
    if (playing) {
      audio.current.pause();
      setPlaying(false);
      setStatus('Playback paused.');
      return;
    }
    if (!streamUrl) {
      setStatus('The live stream is not configured yet.');
      return;
    }
    try {
      audio.current.volume = volume;
      await audio.current.play();
    } catch {
      setPlaying(false);
      setStatus('The stream could not start. Please try again.');
    }
  };

  const changeVolume = (next: number) => {
    setVolume(next);
    if (audio.current) audio.current.volume = next;
  };

  const openPlayer = () => setExpanded(true);
  const onPlayerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPlayer();
    }
  };

  return (
    <main className="brx" data-theme={theme}>
      <audio
        ref={audio}
        src={streamUrl || undefined}
        preload="none"
        onPlaying={() => { setPlaying(true); setStatus('Playing · In His Presence'); }}
        onPause={() => setPlaying(false)}
        onWaiting={() => setStatus('Connecting to the stream…')}
        onEnded={() => { setPlaying(false); setStatus('Playback ended.'); }}
        onError={() => { setPlaying(false); setStatus('The stream is temporarily unavailable.'); }}
      />

      <aside id="brx-nav" className={'brx-sidebar ' + (menuOpen ? 'is-open' : '')} aria-label="Main navigation">
        <button className="brx-brand" onClick={() => choose('Home')} aria-label="The Bride Online Radio home">
          <span className="brx-brand-mark"><Waves size={21} strokeWidth={1.7} /></span>
          <span><b>THE BRIDE</b><small>ONLINE RADIO</small></span>
          <X className="brx-close" size={19} />
        </button>
        <div className="brx-nav-label">EXPLORE</div>
        <nav className="brx-nav">
          <button className={section === 'Home' ? 'active' : ''} onClick={() => choose('Home')} aria-current={section === 'Home' ? 'page' : undefined}>
            <Home size={18} strokeWidth={1.7} /> Home
          </button>
          <button className={section === 'In His Presence' ? 'active' : ''} onClick={() => choose('In His Presence')} aria-current={section === 'In His Presence' ? 'page' : undefined}>
            <Headphones size={18} strokeWidth={1.7} /> In His Presence
            {playing && <i className="brx-dot" aria-label="Audio playing" />}
          </button>
        </nav>
        <div className="brx-sidebar-note">
          <span className="brx-sidebar-rule" />
          <p>A place to pause, listen, and return to what matters.</p>
          <small>THE BRIDE ONLINE RADIO</small>
        </div>
        <div className="brx-sidebar-foot">WORSHIP · REFLECTION · PRESENCE</div>
      </aside>

      {menuOpen && <button className="brx-scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}

      <div className="brx-main">
        <header className={'brx-header ' + (scrolled ? 'is-scrolled' : '')}>
          <button className="brx-icon brx-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation" aria-controls="brx-nav" aria-expanded={menuOpen}>
            <Menu size={20} />
          </button>
          <div className="brx-crumb">THE BRIDE <span>/</span> {section.toUpperCase()}</div>
          <div className="brx-actions">
            <span className="brx-header-note">A SPACE TO LISTEN</span>
            <button className="brx-icon brx-theme-toggle" onClick={toggleTheme} aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode'}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        {section === 'Home' ? (
          <div className="brx-home">
            <section className="brx-welcome">
              <div className="brx-welcome-copy">
                <span className="brx-eyebrow"><i /> THE BRIDE ONLINE RADIO</span>
                <h1>Make room for<br /><em>His presence.</em></h1>
                <p>Worship, reflection, and a moment to be still. Come in, settle down, and listen.</p>
                <div className="brx-buttons">
                  <button className="brx-primary" onClick={() => choose('In His Presence')}>
                    <Play size={15} fill="currentColor" /> Enter the listening room <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>
              <div className="brx-hero-caption">
                <span>01 — LISTEN</span>
                <span>THE BRIDE ONLINE RADIO</span>
              </div>
            </section>

            <section className="brx-home-feature" aria-labelledby="home-listen-title">
              <div className="brx-feature-image" role="img" aria-label="Sunlight falling across a quiet worship space" />
              <div className="brx-feature-copy">
                <span className="brx-eyebrow">THE LISTENING EXPERIENCE</span>
                <h2 id="home-listen-title">In His <em>Presence.</em></h2>
                <p>Step into the live audio room whenever you are ready.</p>
                <div className="brx-feature-status">
                  <span className={streamUrl ? 'is-ready' : 'is-pending'} />
                  {streamUrl ? 'STREAM READY' : 'STREAM SETUP PENDING'}
                </div>
                <button className="brx-text-link" onClick={() => choose('In His Presence')}>Go to In His Presence <ArrowUpRight size={16} /></button>
              </div>
            </section>
          </div>
        ) : (
          <div className="brx-content">
            <section className="brx-listen">
              <div className="brx-listen-shade" />
              <div className="brx-listen-content">
                <span className="brx-eyebrow"><i /> THE BRIDE ONLINE RADIO PRESENTS</span>
                <h1>In His<br /><em>Presence.</em></h1>
                <p>Let the noise fade. Take a moment to listen, reflect, and be still.</p>
                <div
                  className="brx-player"
                  role="button"
                  tabIndex={0}
                  onClick={openPlayer}
                  onKeyDown={onPlayerKeyDown}
                  aria-label="Open expanded audio player"
                >
                  <button className="brx-play" onClick={event => { event.stopPropagation(); void togglePlay(); }} aria-label={playing ? 'Pause stream' : 'Play stream'}>
                    {playing ? <Pause fill="currentColor" size={19} /> : <Play fill="currentColor" size={19} />}
                  </button>
                  <div className="brx-player-copy">
                    <b>{playing ? 'Now playing' : 'Listen to In His Presence'}</b>
                    <small role="status">{status}</small>
                  </div>
                  <span className={'brx-onair ' + (playing ? 'is-playing' : '')}><i />{playing ? 'PLAYING' : 'READY'}</span>
                  <span className="brx-expand-hint">EXPAND</span>
                </div>
                <label className="brx-volume">
                  <Volume2 size={15} />
                  <span>VOLUME</span>
                  <input aria-label="Stream volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={event => changeVolume(Number(event.target.value))} />
                </label>
              </div>
            </section>
            <div className="brx-listen-foot">
              <span>THE BRIDE ONLINE RADIO</span>
              <span>LISTEN AT YOUR OWN PACE</span>
            </div>
          </div>
        )}

        <footer className="brx-footer">
          <span>© {new Date().getFullYear()} THE BRIDE ONLINE RADIO</span>
          <span>WORSHIP · REFLECTION · PRESENCE</span>
        </footer>
      </div>

      {playing && (
        <div
          className="brx-mini"
          role="button"
          tabIndex={0}
          onClick={openPlayer}
          onKeyDown={onPlayerKeyDown}
          aria-label="Open expanded audio player"
        >
          <span className="brx-mini-icon"><AudioLines size={19} /></span>
          <div className="brx-mini-copy"><b>In His Presence</b><small>THE BRIDE ONLINE RADIO</small></div>
          <span className="brx-mini-live"><i /> PLAYING</span>
          <button onClick={event => { event.stopPropagation(); void togglePlay(); }} aria-label="Pause radio"><Pause size={16} fill="currentColor" /></button>
        </div>
      )}

      <nav className="brx-mobile-nav" aria-label="Mobile navigation">
        <button className={section === 'Home' ? 'active' : ''} onClick={() => choose('Home')} aria-current={section === 'Home' ? 'page' : undefined}><Home size={18} />Home</button>
        <button className={section === 'In His Presence' ? 'active' : ''} onClick={() => choose('In His Presence')} aria-current={section === 'In His Presence' ? 'page' : undefined}><Radio size={18} />Listen</button>
      </nav>

      {expanded && (
        <div className="brx-expanded-player" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setExpanded(false); }}>
          <section className="brx-expanded-panel" role="dialog" aria-modal="true" aria-labelledby="expanded-player-title">
            <button className="brx-expanded-close" onClick={() => setExpanded(false)} aria-label="Close expanded player"><X size={20} /></button>
            <span className="brx-eyebrow"><i /> THE BRIDE ONLINE RADIO</span>
            <div className="brx-expanded-art"><Waves size={38} strokeWidth={1.2} /></div>
            <p className="brx-expanded-label">NOW LISTENING</p>
            <h2 id="expanded-player-title">In His <em>Presence.</em></h2>
            <p className="brx-expanded-status" role="status">{status}</p>
            <button className="brx-expanded-play" onClick={() => void togglePlay()} aria-label={playing ? 'Pause stream' : 'Play stream'}>
              {playing ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" />}
            </button>
            <label className="brx-expanded-volume"><Volume2 size={16} /><input aria-label="Expanded player volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={event => changeVolume(Number(event.target.value))} /></label>
          </section>
        </div>
      )}
    </main>
  );
}