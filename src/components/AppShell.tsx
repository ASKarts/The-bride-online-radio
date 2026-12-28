'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Search, Sun, Moon, X, Home, Headphones, Radio, HeartHandshake, Menu, Pause, Play, Volume2, VolumeX, UserRound } from 'lucide-react';
import { useRadio } from '@/components/RadioProvider';
import { createClient } from '@/lib/supabase/client';

const primary = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/listen', label: 'Listen', icon: Headphones },
  { href: '/sermons', label: 'Sermons', icon: Radio },
  { href: '/prayer', label: 'Prayer', icon: HeartHandshake },
  { href: '/more', label: 'More', icon: Menu },
];
const searchable = [
  {href:'/listen',label:'Radio / In His Presence'},
  {href:'/sermons',label:'Latest sermons'},
  {href:'/prayer',label:'Prayer requests'},
  {href:'/schedule',label:'Programme schedule'},
  {href:'/events',label:'Ministry events'},
  {href:'/community',label:'Community and testimonies'},
  {href:'/announcements',label:'News and announcements'},
  {href:'/about',label:'About the ministry'},
  {href:'/giving',label:'Giving'},
  {href:'/login',label:'Sign in'},
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const radio = useRadio();
  const [menuOpen,setMenuOpen]=useState(false);
  const [searchOpen,setSearchOpen]=useState(false);
  const [query,setQuery]=useState('');
  const [theme,setTheme]=useState<'dark'|'light'>('dark');
  const [accountEmail,setAccountEmail]=useState<string|null>(null);
  const hideNav=pathname.startsWith('/admin')||pathname.startsWith('/login')||pathname.startsWith('/phos');
  const active=(href:string)=>href==='/'?pathname==='/':pathname===href||pathname.startsWith(href+'/');
  useEffect(()=>{
    let active=true;
    const supabase=createClient();
    supabase.auth.getUser().then(({data})=>{if(active)setAccountEmail(data.user?.email??null)});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(active)setAccountEmail(session?.user?.email??null)});
    return ()=>{active=false;subscription.unsubscribe()};
  },[]);
  useEffect(()=>{
    try {
      const saved=localStorage.getItem('bride-theme');
      const next=saved==='light'?'light':'dark';
      setTheme(next);
      document.documentElement.dataset.theme=next;
      document.documentElement.style.colorScheme=next;
    } catch {
      document.documentElement.dataset.theme='dark';
      document.documentElement.style.colorScheme='dark';
    }
  },[]);
  const toggleTheme=()=>{
    const next=theme==='dark'?'light':'dark';
    setTheme(next);
    document.documentElement.dataset.theme=next;
    document.documentElement.style.colorScheme=next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',next==='dark'?'#0B0814':'#FAF8F4');
    try { localStorage.setItem('bride-theme',next); } catch {}
  };
  const results=useMemo(()=>searchable.filter(x=>x.label.toLowerCase().includes(query.toLowerCase())),[query]);
  const immersive=pathname==='/listen';
  const showLivePlayer=radio.isLive && !hideNav && !immersive && ['/', '/schedule', '/sermons'].includes(pathname);
  return <div className={immersive?'br-app-shell redesign-shell is-player':'br-app-shell redesign-shell'}>
    {!hideNav&&!immersive&&<header className="redesign-header">
      <Link href="/" className="redesign-brand" aria-label="The Bride Online Radio home"><span className="brand-symbol"><Radio size={19}/></span><span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span></Link>
      <div className="redesign-header-actions">
        <button className="icon-action" aria-label="Search" onClick={()=>setSearchOpen(v=>!v)}>{searchOpen?<X size={19}/>:<Search size={19}/>}</button>
        <button className="icon-action" aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'} onClick={toggleTheme}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button>
        <Link className="icon-action account-action" href={accountEmail?'/profile':'/login'} aria-label={accountEmail?'My profile':'Sign in'} title={accountEmail?`Signed in: ${accountEmail}`:'Sign in'}><UserRound size={19}/></Link>
        <button className="icon-action mobile-menu-button" aria-label="Open menu" onClick={()=>setMenuOpen(v=>!v)}><Menu size={19}/></button>
      </div>
      {searchOpen&&<div className="search-panel"><label htmlFor="site-search">Search the ministry</label><div className="search-field"><Search size={17}/><input id="site-search" autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search radio, sermons, events…"/><button onClick={()=>{setQuery('');setSearchOpen(false)}} aria-label="Close search"><X size={17}/></button></div><div className="search-results">{results.map(x=><Link key={x.href} href={x.href} onClick={()=>setSearchOpen(false)}>{x.label}</Link>)}{!results.length&&<p>No matching sections.</p>}</div></div>}
      {menuOpen&&<div className="search-panel mobile-menu-panel">{searchable.map(x=><Link key={x.href} href={x.href} onClick={()=>setMenuOpen(false)}>{x.label}</Link>)}</div>}
    </header>}
    <div className={hideNav?'br-page-content is-standalone':'br-page-content redesign-page-content'}>{children}</div>
    {showLivePlayer&&<aside className="radio-mini-player" aria-label="Live radio player"><span className={radio.playing?'radio-mini-mark is-playing':'radio-mini-mark'}><Radio size={18}/></span><span className="radio-mini-copy"><strong>{radio.status === 'failed' ? 'In His Presence · STREAM ISSUE' : 'In His Presence · LIVE'}</strong><small>{radio.message}</small></span><button type="button" onClick={()=>radio.playing?radio.pause():void (radio.status === 'failed' ? radio.retry() : radio.play())} aria-label={radio.playing?'Pause radio':radio.status === 'failed'?'Retry radio':'Play live radio'}>{radio.playing?<Pause size={18}/>:radio.status === 'failed'?<Radio size={18}/>:<Play size={18}/>}</button><button type="button" className="radio-mini-volume" onClick={radio.toggleMute} aria-label={radio.muted?'Unmute radio':'Mute radio'}>{radio.muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button></aside>}
    {!hideNav&&!immersive&&<nav className="redesign-bottom-nav" aria-label="Primary navigation">{primary.map(item=>{const Icon=item.icon;return <Link key={item.href} href={item.href} className={active(item.href)?'active':''} aria-current={active(item.href)?'page':undefined}><Icon size={19}/><span>{item.label}</span></Link>})}</nav>}
  </div>;
}
