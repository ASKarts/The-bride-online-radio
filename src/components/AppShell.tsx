'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, BookOpen, CalendarDays, Headphones, Home, Menu, Radio, X } from 'lucide-react';

const primary = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/listen', label: 'Listen', icon: Headphones },
  { href: '/bible', label: 'Bible', icon: BookOpen },
  { href: '/sermons', label: 'Sermons', icon: Radio },
  { href: '/more', label: 'Explore', icon: CalendarDays },
];
const extra = [
  { href: '/schedule', label: 'Schedule' },
  { href: '/events', label: 'Events' },
  { href: '/prayer', label: 'Prayer' },
  { href: '/announcements', label: 'Announcements' },
  { href: '/community', label: 'Community' },
  { href: '/about', label: 'About' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const hideNav = pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/phos');
  const active = (href: string) => href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');

  return (
    <div className="br-app-shell modern-shell">
      {!hideNav && <header className="modern-header">
        <Link href="/" className="modern-brand" aria-label="The Bride Online Radio home" onClick={() => setMenuOpen(false)}>
          <span className="modern-brand-mark"><Radio size={19}/></span>
          <span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span>
        </Link>
        <nav className="modern-desktop-nav" aria-label="Main navigation">
          {primary.map(item => <Link key={item.href} href={item.href} className={active(item.href) ? 'active' : ''}>{item.label}</Link>)}
        </nav>
        <div className="modern-header-actions">
          <Link href="/listen" className="modern-header-cta"><span className="header-live-dot"/> Listen live <ArrowUpRight size={15}/></Link>
          <button type="button" className="modern-menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button>
        </div>
        {menuOpen && <div className="modern-menu-panel">
          <div className="menu-panel-heading"><span>EXPLORE THE MINISTRY</span><small>Choose a section</small></div>
          <div className="menu-panel-grid">
            {[...primary, ...extra.filter(item => !primary.some(p => p.href === item.href))].map(item => <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className={active(item.href) ? 'active' : ''}>{item.label}<ArrowUpRight size={15}/></Link>)}
          </div>
        </div>}
      </header>}
      <div className={hideNav ? 'br-page-content is-standalone' : 'br-page-content modern-page-content'}>{children}</div>
      {!hideNav && <nav className="modern-mobile-nav" aria-label="Primary navigation">
        {primary.map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href} className={active(item.href) ? 'active' : ''} aria-current={active(item.href) ? 'page' : undefined}><Icon size={19}/><span>{item.label}</span></Link>; })}
      </nav>}
    </div>
  );
}
