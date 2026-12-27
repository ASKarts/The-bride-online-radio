'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BookOpen, Headphones, Home, Layers3, Moon, Radio, Sun, Menu } from 'lucide-react';

const nav = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/listen', label: 'Listen', icon: Headphones },
  { href: '/bible', label: 'Bible', icon: BookOpen },
  { href: '/sermons', label: 'Sermons', icon: Radio },
  { href: '/more', label: 'More', icon: Layers3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [light, setLight] = useState(false);
  const [ready, setReady] = useState(false);
  const hideNav = pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/phos');

  useEffect(() => {
    const saved = localStorage.getItem('bride-theme');
    const next = saved === 'light';
    setLight(next);
    document.documentElement.dataset.theme = next ? 'light' : 'dark';
    setReady(true);
  }, []);

  function toggleTheme() {
    setLight(current => {
      const next = !current;
      document.documentElement.dataset.theme = next ? 'light' : 'dark';
      localStorage.setItem('bride-theme', next ? 'light' : 'dark');
      return next;
    });
  }

  return <div className="br-app-shell">
    {!hideNav && <header className="br-topbar">
      <Link href="/" className="br-brand" aria-label="The Bride Online Radio home">
        <span className="br-brand-mark"><Radio size={18}/></span>
        <span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span>
      </Link>
      <div className="br-top-actions">
        <span className="br-top-caption">FAITH · WORSHIP · THE WORD</span>
        <button className="br-theme-toggle" onClick={toggleTheme} aria-label={light ? 'Use dark theme' : 'Use light theme'}>{ready && light ? <Moon size={17}/> : <Sun size={17}/>}</button>
      </div>
    </header>}
    <div className={hideNav ? 'br-page-content is-standalone' : 'br-page-content'}>{children}</div>
    {!hideNav && <nav className="br-bottom-nav" aria-label="Main navigation">
      {nav.map(item => {
        const Icon = item.icon;
        const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(item.href + '/');
        return <Link key={item.href} href={item.href} className={active ? 'br-nav-item active' : 'br-nav-item'} aria-current={active ? 'page' : undefined}>
          <Icon size={19} strokeWidth={active ? 2.3 : 1.8}/><span>{item.label}</span>
        </Link>;
      })}
    </nav>}
  </div>;
}
