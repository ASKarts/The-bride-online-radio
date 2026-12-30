'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Home, Headphones, Compass, HeartHandshake, Menu, X, Sun, Moon,
  UserRound, Search, Radio, Play, Pause, Volume2, VolumeX, ChevronRight,
  CalendarDays, MessageCircle, Megaphone, Info, HandHeart, Mic2,
  type LucideIcon,
} from 'lucide-react';
import { useRadio } from '@/components/RadioProvider';
import { createClient } from '@/lib/supabase/client';

type NavChild = { href: string; label: string; detail: string; icon: LucideIcon };
type NavItem = { href: string; label: string; icon: LucideIcon; paths: string[]; items?: NavChild[] };

const groups: NavItem[] = [
  { href: '/', label: 'Home', icon: Home, paths: ['/'] },
  { href: '/listen', label: 'Listen', icon: Headphones, paths: ['/listen'] },
  {
    href: '/sermons', label: 'Discover', icon: Compass,
    paths: ['/sermons', '/schedule', '/events'],
    items: [
      { href: '/sermons', label: 'Sermons', detail: 'Teaching library', icon: Mic2 },
      { href: '/schedule', label: 'Programme schedule', detail: 'Broadcast timetable', icon: CalendarDays },
      { href: '/events', label: 'Events', detail: 'Upcoming gatherings', icon: CalendarDays },
    ],
  },
  {
    href: '/prayer', label: 'Community', icon: HeartHandshake,
    paths: ['/prayer', '/community'],
    items: [
      { href: '/prayer', label: 'Prayer', detail: 'Share a private request', icon: HeartHandshake },
      { href: '/community', label: 'Community', detail: 'Stories and encouragement', icon: MessageCircle },
    ],
  },
  {
    href: '/more', label: 'More', icon: Menu,
    paths: ['/more', '/about', '/announcements', '/giving', '/profile'],
  },
];

const searchable = [
  { href: '/listen', label: 'In His Presence radio' },
  { href: '/sermons', label: 'Sermons and teaching' },
  { href: '/schedule', label: 'Programme schedule' },
  { href: '/events', label: 'Ministry events' },
  { href: '/prayer', label: 'Prayer requests' },
  { href: '/community', label: 'Community and testimonies' },
  { href: '/announcements', label: 'Announcements' },
  { href: '/about', label: 'About the ministry' },
  { href: '/giving', label: 'Giving' },
  { href: '/profile', label: 'My profile' },
  { href: '/login', label: 'Sign in or create an account' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const radio = useRadio();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement>(null);
  const hideNav = pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/phos');
  const results = searchable.filter((item) => item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()));

  const isActive = (item: NavItem) =>
    item.paths.some((path) => path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(path + '/'));

  useEffect(() => {
    let alive = true;
    try {
      const supabase = createClient();
      void supabase.auth.getUser().then(({ data }) => {
        if (alive) setAccountEmail(data.user?.email ?? null);
      }).catch(() => { if (alive) setAccountEmail(null); });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (alive) setAccountEmail(session?.user?.email ?? null);
      });
      return () => { alive = false; subscription.unsubscribe(); };
    } catch {
      setAccountEmail(null);
      return () => { alive = false; };
    }
  }, []);

  useEffect(() => {
    try {
      const next = localStorage.getItem('bride-theme') === 'light' ? 'light' : 'dark';
      setTheme(next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    } catch {
      document.documentElement.dataset.theme = 'dark';
    }
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setActiveMenu(null);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (menuOpen) drawerRef.current?.querySelector<HTMLElement>('[data-initial-focus]')?.focus();
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const overlay = searchOpen
      ? document.querySelector<HTMLElement>('.br-search-dialog')
      : drawerRef.current;
    if (!overlay) return;
    const selector = 'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])';
    const focusable = () => Array.from(overlay.querySelectorAll<HTMLElement>(selector)).filter((node) => node.getClientRects().length > 0);
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) { event.preventDefault(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !overlay.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !overlay.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', trap);
    return () => document.removeEventListener('keydown', trap);
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (searchOpen) {
        setSearchOpen(false);
        window.setTimeout(() => searchTriggerRef.current?.focus(), 0);
      } else if (menuOpen) {
        setMenuOpen(false);
        window.setTimeout(() => drawerTriggerRef.current?.focus(), 0);
      } else if (activeMenu) {
        setActiveMenu(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, menuOpen, activeMenu]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    const apply = () => {
      setTheme(next);
      root.dataset.theme = next;
      root.style.colorScheme = next;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#f7f7f4' : '#090909');
      try { localStorage.setItem('bride-theme', next); } catch { /* storage may be unavailable */ }
    };
    const doc = document as Document & { startViewTransition?: (callback: () => void) => { finished: Promise<void> } };
    if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(apply);
    else apply();
  }

  const showPlayer = (radio.playing || radio.status === 'connecting' || radio.status === 'buffering') && !hideNav;

  return (
    <div className="br-app-shell">
      <a className="br-skip-link" href="#main-content">Skip to content</a>
      {!hideNav && (
        <header className="redesign-header">
          <div className="redesign-header-inner">
            <Link href="/" className="redesign-brand" aria-label="The Bride Online Radio home">
              <span className="brand-symbol"><Radio size={18} strokeWidth={1.7} /></span>
              <span className="brand-wordmark"><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span>
            </Link>
            <nav className="redesign-desktop-nav" aria-label="Primary navigation">
              {groups.map((item) => {
                const Icon = item.icon;
                if (item.items) {
                  return (
                    <div className="redesign-nav-group" key={item.href}>
                      <button type="button" className={isActive(item) ? 'active' : ''} aria-expanded={activeMenu === item.label} onClick={() => setActiveMenu(activeMenu === item.label ? null : item.label)}>
                        <Icon size={16} /><span>{item.label}</span><ChevronRight className="nav-chevron" size={13} />
                      </button>
                      {activeMenu === item.label && (
                        <div className="redesign-nav-popover">
                          {item.items.map((child) => {
                            const ChildIcon = child.icon;
                            return <Link href={child.href} key={child.href}><ChildIcon size={17} /><span><strong>{child.label}</strong><small>{child.detail}</small></span><ChevronRight size={14} /></Link>;
                          })}
                        </div>
                      )}
                    </div>
                  );
                }
                return <Link href={item.href} key={item.href} className={isActive(item) ? 'active' : ''} aria-current={isActive(item) ? 'page' : undefined}><Icon size={16} /><span>{item.label}</span></Link>;
              })}
            </nav>
            <div className="redesign-header-actions">
              <button ref={searchTriggerRef} className="icon-action" type="button" onClick={() => { setActiveMenu(null); setSearchOpen(true); }} aria-label="Search the site"><Search size={18} /></button>
              <button className="icon-action" type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
              <Link className="icon-action account-action" href={accountEmail ? '/profile' : '/login'} aria-label={accountEmail ? 'My profile' : 'Sign in'}><UserRound size={18} /></Link>
              <button ref={drawerTriggerRef} className="icon-action mobile-menu-button" type="button" aria-label={menuOpen ? 'Close navigation drawer' : 'Open navigation drawer'} aria-expanded={menuOpen} onClick={() => { setActiveMenu(null); setMenuOpen((open) => !open); }}><Menu size={19} /></button>
            </div>
          </div>
        </header>
      )}

      <div id="main-content" tabIndex={-1} className={hideNav ? 'br-page-content is-standalone' : 'br-page-content'}>
        {children}
      </div>

      {showPlayer && (
        <aside className="radio-mini-player" aria-label="In His Presence audio player">
          <Link href="/listen" className="radio-mini-open" aria-label="Open full radio player">
            <span className="radio-mini-mark"><Radio size={18} /></span>
            <span className="radio-mini-copy"><strong>IN HIS PRESENCE</strong><small>{radio.message}</small></span>
            <span className="radio-mini-visualizer" aria-hidden="true">{[7, 12, 17, 10, 15, 8, 13].map((height, index) => <i key={index} style={{ '--bar-height': height + 'px' } as CSSProperties} />)}</span>
          </Link>
          <button className="radio-mini-play" type="button" onClick={() => radio.playing ? radio.pause() : radio.status === 'failed' ? void radio.retry() : void radio.play()} aria-label={radio.playing ? 'Pause radio' : 'Play live radio'}>{radio.playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button>
          <button className="radio-mini-volume" type="button" onClick={radio.toggleMute} aria-label={radio.muted ? 'Unmute radio' : 'Mute radio'}>{radio.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
        </aside>
      )}

      {!hideNav && (
        <nav className="redesign-bottom-nav" aria-label="Primary navigation">
          {groups.map((item) => {
            const Icon = item.icon;
            return <Link href={item.href} key={item.href} className={isActive(item) ? 'active' : ''} aria-current={isActive(item) ? 'page' : undefined}><Icon size={19} /><span>{item.label}</span></Link>;
          })}
        </nav>
      )}

      {menuOpen && !hideNav && (
        <>
          <button className="br-drawer-backdrop" type="button" aria-label="Close navigation drawer" onClick={() => { setMenuOpen(false); drawerTriggerRef.current?.focus(); }} />
          <aside className="br-push-drawer" ref={drawerRef} role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="br-drawer-head"><span className="drawer-kicker">THE BRIDE · EXPLORE</span><button type="button" data-initial-focus className="icon-action" onClick={() => { setMenuOpen(false); drawerTriggerRef.current?.focus(); }} aria-label="Close menu"><X size={18} /></button></div>
            <p className="br-drawer-section-label">PRIMARY DESTINATIONS</p>
            {groups.map((item) => {
              const Icon = item.icon;
              return <Link href={item.href} key={item.href} onClick={() => setMenuOpen(false)}><Icon size={18} /><span>{item.label}</span><ChevronRight size={15} /></Link>;
            })}
            <p className="br-drawer-section-label">EXPLORE MORE</p>
            {searchable.filter((item) => !['/listen', '/sermons', '/prayer', '/profile', '/login'].includes(item.href)).map((item) => <Link href={item.href} key={item.href} onClick={() => setMenuOpen(false)}>{item.label}<ChevronRight size={15} /></Link>)}
            <p className="br-drawer-foot">WORSHIP · TEACHING · ENCOURAGEMENT</p>
          </aside>
        </>
      )}

      {searchOpen && !hideNav && (
        <>
          <button className="br-search-backdrop" type="button" aria-label="Close search" onClick={() => { setSearchOpen(false); searchTriggerRef.current?.focus(); }} />
          <section className="br-search-dialog" role="dialog" aria-modal="true" aria-label="Search the app">
            <div className="br-search-heading"><div><span className="drawer-kicker">FIND YOUR WAY</span><h2>Search The Bride</h2></div><button type="button" className="icon-action" onClick={() => { setSearchOpen(false); searchTriggerRef.current?.focus(); }} aria-label="Close search"><X size={18} /></button></div>
            <label className="br-search-field"><Search size={18} /><input ref={searchRef} data-initial-focus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search sermons, pages, prayer..." /><button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search"><X size={16} /></button></label>
            <div className="br-search-results">{results.map((item) => <Link href={item.href} key={item.href} onClick={() => setSearchOpen(false)}>{item.label}<ChevronRight size={16} /></Link>)}{results.length === 0 && <p>No matching pages. Try another search.</p>}</div>
          </section>
        </>
      )}
    </div>
  );
}
