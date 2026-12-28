'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Sun, Moon, Home, Headphones, Radio, HeartHandshake, Menu, Pause, Play, Volume2, VolumeX, UserRound } from 'lucide-react';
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
  const toggleTheme=(event:React.MouseEvent<HTMLButtonElement>)=>{
    const next=theme==='dark'?'light':'dark';
    const button=event.currentTarget.getBoundingClientRect();
    const x=button.left+button.width/2;
    const y=button.top+button.height/2;
    const root=document.documentElement;
    root.style.setProperty('--theme-wipe-x',x+'px');
    root.style.setProperty('--theme-wipe-y',y+'px');
    const doc=document as Document&{startViewTransition?:(callback:()=>void)=>{finished:Promise<void>}};
    const apply=()=>{setTheme(next);root.dataset.theme=next;root.style.colorScheme=next;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',next==='dark'?'#0B0814':'#FAF8F4');try{localStorage.setItem('bride-theme',next)}catch{}};
    if(doc.startViewTransition){doc.startViewTransition(apply)}else{root.dataset.themeWipe='active';apply();window.setTimeout(()=>delete root.dataset.themeWipe,650)}
  };
  const immersive=pathname==='/listen';
  const showLivePlayer=radio.isLive && !hideNav && !immersive && ['/', '/schedule', '/sermons'].includes(pathname);
  return <div className={immersive?'br-app-shell redesign-shell is-player':'br-app-shell redesign-shell'}>
    {!hideNav&&!immersive&&<header className="redesign-header">
      <Link href="/" className="redesign-brand" aria-label="The Bride Online Radio home"><span className="brand-symbol"><Radio size={19}/></span><span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span></Link>
      <div className="redesign-header-actions">
        <button className="icon-action" aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'} onClick={toggleTheme}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button>
        <Link className="icon-action account-action" href={accountEmail?'/profile':'/login'} aria-label={accountEmail?'My profile':'Sign in'} title={accountEmail?`Signed in: ${accountEmail}`:'Sign in'}><UserRound size={19}/></Link>
        <button className="icon-action mobile-menu-button" aria-label="Open menu" aria-expanded={menuOpen} onClick={e=>{const header=e.currentTarget.closest(".redesign-header") as HTMLElement|null;const button=e.currentTarget.getBoundingClientRect();const box=header?.getBoundingClientRect();if(header&&box){header.style.setProperty("--menu-origin-x",`${button.left+button.width/2-box.left}px`);header.style.setProperty("--menu-origin-y",`${button.top+button.height/2-box.top}px`)}setMenuOpen(v=>!v)}}><Menu size={19}/></button>
      </div>
      {menuOpen&&<div className="search-panel mobile-menu-panel">{searchable.map(x=><Link key={x.href} href={x.href} onClick={()=>setMenuOpen(false)}>{x.label}</Link>)}</div>}
    </header>}
    <div className={hideNav?'br-page-content is-standalone':'br-page-content redesign-page-content'}>{children}</div>
    {showLivePlayer&&<aside className="radio-mini-player" aria-label="Live radio player"><span className={radio.playing?'radio-mini-mark is-playing':'radio-mini-mark'}><Radio size={18}/></span><span className="radio-mini-copy"><strong>{radio.status === 'failed' ? 'In His Presence · STREAM ISSUE' : 'In His Presence · LIVE'}</strong><small>{radio.message}</small></span><button type="button" onClick={()=>radio.playing?radio.pause():void (radio.status === 'failed' ? radio.retry() : radio.play())} aria-label={radio.playing?'Pause radio':radio.status === 'failed'?'Retry radio':'Play live radio'}>{radio.playing?<Pause size={18}/>:radio.status === 'failed'?<Radio size={18}/>:<Play size={18}/>}</button><button type="button" className="radio-mini-volume" onClick={radio.toggleMute} aria-label={radio.muted?'Unmute radio':'Mute radio'}>{radio.muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button></aside>}
    {!hideNav&&!immersive&&<nav className="redesign-bottom-nav" aria-label="Primary navigation">{primary.map(item=>{const Icon=item.icon;return <Link key={item.href} href={item.href} className={active(item.href)?'active':''} aria-current={active(item.href)?'page':undefined}><Icon size={19}/><span>{item.label}</span></Link>})}</nav>}
  </div>;
}
