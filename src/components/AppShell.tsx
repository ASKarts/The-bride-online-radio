'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Sun,Moon,Home,Headphones,Radio,HeartHandshake,Menu,Pause,Play,Volume2,VolumeX,UserRound,Search,X,ChevronRight,Clock3,CalendarDays,MessageCircle,Info,HandHeart } from 'lucide-react';
import { useRadio } from '@/components/RadioProvider';
import { createClient } from '@/lib/supabase/client';
const primary=[
{href:'/',label:'Home',icon:Home,shortcuts:[{href:'/announcements',label:'Announcements',icon:Info},{href:'/events',label:'Events',icon:CalendarDays}]},
{href:'/listen',label:'Listen',icon:Headphones,shortcuts:[{href:'/schedule',label:'Programme schedule',icon:Clock3}]},
{href:'/sermons',label:'Sermons',icon:Radio,shortcuts:[{href:'/sermons',label:'All sermons',icon:Radio}]},
{href:'/prayer',label:'Prayer',icon:HeartHandshake,shortcuts:[{href:'/community',label:'Community',icon:MessageCircle}]},
{href:'/more',label:'More',icon:Menu,shortcuts:[{href:'/about',label:'About the ministry',icon:Info},{href:'/giving',label:'Giving',icon:HandHeart},{href:'/profile',label:'My profile',icon:UserRound}]}
];
const searchable=[{href:'/listen',label:'Radio / In His Presence'},{href:'/sermons',label:'Sermons'},{href:'/prayer',label:'Prayer requests'},{href:'/schedule',label:'Programme schedule'},{href:'/events',label:'Ministry events'},{href:'/community',label:'Community'},{href:'/announcements',label:'Announcements'},{href:'/about',label:'About the ministry'},{href:'/giving',label:'Giving'},{href:'/login',label:'Sign in'}];
export function AppShell({children}:{children:React.ReactNode}){
 const pathname=usePathname(),radio=useRadio();
 const [menuOpen,setMenuOpen]=useState(false),[playerExpanded,setPlayerExpanded]=useState(false),[searchOpen,setSearchOpen]=useState(false),[searchQuery,setSearchQuery]=useState(''),[shortcuts,setShortcuts]=useState<number|null>(null),[scrolled,setScrolled]=useState(false),[theme,setTheme]=useState<'dark'|'light'>('dark'),[accountEmail,setAccountEmail]=useState<string|null>(null);
 const holdTimer=useRef<number|null>(null),holdFired=useRef(false),overlayTriggerRef=useRef<HTMLElement|null>(null);
 const hideNav=pathname.startsWith('/admin')||pathname.startsWith('/login')||pathname.startsWith('/phos');
 const isNavActive=(item:typeof primary[number])=>(item.href==='/'?pathname==='/':pathname===item.href||pathname.startsWith(item.href+'/'))||item.shortcuts.some(link=>link.href!=='/'&&(pathname===link.href||pathname.startsWith(link.href+'/')));
 useEffect(()=>{let alive=true;try{const supabase=createClient();void supabase.auth.getUser().then(({data})=>{if(alive)setAccountEmail(data.user?.email??null)}).catch(()=>{if(alive)setAccountEmail(null)});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(alive)setAccountEmail(session?.user?.email??null)});return()=>{alive=false;subscription.unsubscribe()}}catch{setAccountEmail(null);return()=>{alive=false}}},[]);
 useEffect(()=>{const onScroll=()=>setScrolled(window.scrollY>48);onScroll();window.addEventListener('scroll',onScroll,{passive:true});return()=>window.removeEventListener('scroll',onScroll)},[]);
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenuOpen(false);setPlayerExpanded(false);setSearchOpen(false);setShortcuts(null);}};window.addEventListener('keydown',onKey);return()=>{window.removeEventListener('keydown',onKey)}},[]);
 useEffect(()=>{
  const selector=searchOpen?'.br-bottom-search':menuOpen?'.br-push-drawer':shortcuts!==null?'.br-shortcuts-popover':null;
  if(!selector)return;
  const overlay=document.querySelector<HTMLElement>(selector);
  if(!overlay)return;
  const focusSelector='a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const getFocusable=()=>Array.from(overlay.querySelectorAll<HTMLElement>(focusSelector)).filter(node=>node.getClientRects().length>0&&!node.hasAttribute('hidden'));
  const initial=overlay.querySelector<HTMLElement>('[data-overlay-initial-focus]')||getFocusable()[0];
  initial?.focus();
  const trapFocus=(event:KeyboardEvent)=>{
   if(event.key!=='Tab')return;
   const items=getFocusable();
   if(!items.length){event.preventDefault();return;}
   const first=items[0],last=items[items.length-1],active=document.activeElement;
   if(event.shiftKey&&(active===first||!overlay.contains(active))){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&(active===last||!overlay.contains(active))){event.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',trapFocus);
  return()=>{
   document.removeEventListener('keydown',trapFocus);
   const trigger=overlayTriggerRef.current;
   if(trigger?.isConnected)trigger.focus();
   overlayTriggerRef.current=null;
  };
 },[menuOpen,searchOpen,shortcuts]);
 useEffect(()=>{try{const next=localStorage.getItem('bride-theme')==='light'?'light':'dark';setTheme(next);document.documentElement.dataset.theme=next;document.documentElement.style.colorScheme=next;document.querySelector('meta[name=\"theme-color\"]')?.setAttribute('content',next==='light'?'#ffffff':'#000000')}catch{document.documentElement.dataset.theme='dark';document.documentElement.style.colorScheme='dark'}},[]);

 useEffect(()=>{setMenuOpen(false);setPlayerExpanded(false);setSearchOpen(false);setShortcuts(null)},[pathname]);
 const toggleTheme=(e:React.MouseEvent<HTMLButtonElement>)=>{const next=theme==='dark'?'light':'dark',b=e.currentTarget.getBoundingClientRect(),root=document.documentElement;root.style.setProperty('--theme-wipe-x',b.left+b.width/2+'px');root.style.setProperty('--theme-wipe-y',b.top+b.height/2+'px');const doc=document as Document&{startViewTransition?:(callback:()=>void)=>{finished:Promise<void>}};const apply=()=>{setTheme(next);root.dataset.theme=next;root.style.colorScheme=next;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',next==='light'?'#ffffff':'#000000');try{localStorage.setItem('bride-theme',next)}catch{}};if(doc.startViewTransition)doc.startViewTransition(apply);else{root.dataset.themeWipe='active';apply();window.setTimeout(()=>root.removeAttribute('data-theme-wipe'),650)}};
 const clearHold=()=>{if(holdTimer.current){window.clearTimeout(holdTimer.current);holdTimer.current=null}};
 const cancelHold=()=>{clearHold();holdFired.current=false};
 useEffect(()=>()=>{if(holdTimer.current)window.clearTimeout(holdTimer.current);holdTimer.current=null},[]);
 const beginHold=(index:number,trigger:HTMLElement)=>{clearHold();holdFired.current=false;holdTimer.current=window.setTimeout(()=>{holdTimer.current=null;holdFired.current=true;overlayTriggerRef.current=trigger;setShortcuts(index);if('vibrate'in navigator)navigator.vibrate?.(18)},520)};
 const updateSpotlight=(e:React.PointerEvent<HTMLDivElement>)=>{
  if(e.pointerType!=='mouse')return;
  const card=(e.target as HTMLElement).closest<HTMLElement>('.br-more-card,[data-admin-record]');
  if(!card)return;
  const rect=card.getBoundingClientRect();
  card.style.setProperty('--spot-x',`${e.clientX-rect.left}px`);
  card.style.setProperty('--spot-y',`${e.clientY-rect.top}px`);
  card.style.setProperty('--spot-visible','1');
 };
 const clearSpotlight=(e:React.PointerEvent<HTMLDivElement>)=>{
  const card=(e.target as HTMLElement).closest<HTMLElement>('.br-more-card,[data-admin-record]');
  if(card&&!card.contains(e.relatedTarget as Node|null))card.style.setProperty('--spot-visible','0');
 };
 const immersive=false,showLivePlayer=radio.playing&&!hideNav,results=searchable.filter(x=>x.label.toLowerCase().includes(searchQuery.trim().toLowerCase()));
 return <div onPointerMoveCapture={updateSpotlight} onPointerOutCapture={clearSpotlight} className={immersive?'br-app-shell redesign-shell is-player':'br-app-shell redesign-shell'}>
 {!hideNav&&<header className={scrolled?'redesign-header is-compact':'redesign-header'}><div className="redesign-header-main"><Link href="/" className="redesign-brand" aria-label="The Bride Online Radio home"><span className="brand-symbol"><Radio size={19}/></span><span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span></Link><nav className="redesign-desktop-nav" aria-label="Primary navigation">{primary.map(item=>{const Icon=item.icon;return <Link key={item.href} href={item.href} className={isNavActive(item)?'active':''} aria-current={isNavActive(item)?'page':undefined}><Icon size={17}/><span>{item.label==='Listen'?'In His Presence':item.label}</span></Link>})}</nav></div><div className="redesign-header-actions"><button className="icon-action header-search-action" type="button" onClick={e=>{overlayTriggerRef.current=e.currentTarget;setSearchOpen(true)}} aria-label="Search the site"><Search size={19}/></button><button className="icon-action" aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'} onClick={toggleTheme}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button><Link className="icon-action account-action" href={accountEmail?'/profile':'/login'} aria-label={accountEmail?'My profile':'Sign in'} title={accountEmail?'Signed in: '+accountEmail:'Sign in'}><UserRound size={19}/></Link><button className="icon-action mobile-menu-button" aria-label={menuOpen?'Close navigation drawer':'Open navigation drawer'} aria-expanded={menuOpen} onClick={e=>{if(menuOpen){setMenuOpen(false)}else{overlayTriggerRef.current=e.currentTarget;setMenuOpen(true)}}}><span className={menuOpen?'menu-icon-stack is-open':'menu-icon-stack'} aria-hidden="true"><Menu size={19}/><X size={19}/></span></button></div></header>}
 <div className={hideNav?'br-page-content is-standalone':'br-page-content redesign-page-content'}>{children}</div>
 {showLivePlayer&&<aside className={playerExpanded?"radio-mini-player is-expanded":"radio-mini-player"} aria-label="In His Presence audio player"><button type="button" className="radio-mini-open" aria-label={playerExpanded?"Collapse audio player":"Expand audio player"} aria-expanded={playerExpanded} onClick={()=>setPlayerExpanded(v=>!v)}><span className={radio.playing?"radio-mini-mark is-playing":"radio-mini-mark"}><Radio size={18}/></span><span className="radio-mini-copy"><strong>{radio.status==='failed'?'IN HIS PRESENCE · CONNECTION ISSUE':'IN HIS PRESENCE · LIVE RADIO'}</strong><small>{radio.message}</small></span><span className={radio.playing?'radio-mini-visualizer is-active':'radio-mini-visualizer'} aria-hidden="true">{[7,12,17,10,15,8,13,18,11].map((height,index)=><i key={index} style={{'--bar-height':height+'px'} as React.CSSProperties}/>)}</span><span className="radio-mini-expand-hint" aria-hidden="true">{playerExpanded?"LESS":"MORE"}</span></button><button className="radio-mini-play" type="button" onClick={()=>{if(radio.playing){radio.pause()}else if(radio.status==='failed'){void radio.retry()}else{void radio.play()}}} aria-label={radio.playing?"Pause radio":radio.status==='failed'?"Retry radio":"Play live radio"}>{radio.playing?<Pause size={18} fill="currentColor"/>:radio.status==='failed'?<Radio size={18}/>:<Play size={18} fill="currentColor"/>}</button><button type="button" className="radio-mini-volume" onClick={()=>radio.toggleMute()} aria-label={radio.muted?"Unmute radio":"Mute radio"}>{radio.muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>{playerExpanded&&<div className="radio-mini-details"><span>IN HIS PRESENCE</span><span>{radio.playing?"ON AIR · PLAYING":"READY TO PLAY"}</span><Link href="/listen">OPEN FULL PLAYER <ChevronRight size={14}/></Link></div>}</aside>}
 {!hideNav&&<nav className={["redesign-bottom-nav",scrolled?"is-compact":""].join(" ")} aria-label="Primary navigation">
 {primary.map((item,i)=>{const Icon=item.icon;return <Link key={item.href} href={item.href} className={isNavActive(item)?'active':''} aria-current={isNavActive(item)?'page':undefined} onPointerDown={e=>beginHold(i,e.currentTarget)} onPointerUp={clearHold} onPointerLeave={cancelHold} onPointerCancel={cancelHold} onContextMenu={e=>{e.preventDefault();cancelHold();overlayTriggerRef.current=e.currentTarget;setShortcuts(i)}} onClick={e=>{if(holdFired.current){e.preventDefault();holdFired.current=false;return}}}><Icon size={19}/><span>{item.label}</span></Link>})}
 </nav>}
 {menuOpen&&!hideNav&&<><button className="br-drawer-backdrop" aria-label="Close navigation drawer" onClick={()=>setMenuOpen(false)}/><aside className="br-push-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu"><div className="br-drawer-head"><div className="redesign-brand"><span className="brand-symbol"><Radio size={19}/></span><span><strong>THE BRIDE</strong><small>ONLINE RADIO</small></span></div><button className="icon-action" data-overlay-initial-focus onClick={()=>setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button></div><p className="br-drawer-kicker">EXPLORE</p>{searchable.map(x=><a key={x.href} href={x.href}>{x.label}<ChevronRight size={16}/></a>)}<p className="br-drawer-foot">Worship · Teaching · Encouragement</p></aside></>}
 {shortcuts!==null&&<><button className="br-shortcuts-scrim" aria-label="Close shortcuts" onClick={()=>setShortcuts(null)}/><aside className="br-shortcuts-popover" role="dialog" aria-label={primary[shortcuts]?.label+' shortcuts'}><div><strong>{primary[shortcuts]?.label} shortcuts</strong><button data-overlay-initial-focus onClick={()=>setShortcuts(null)} aria-label="Close shortcuts"><X size={16}/></button></div>{primary[shortcuts]?.shortcuts.map(x=>{const Icon=x.icon;return <a key={x.href} href={x.href}><Icon size={17}/>{x.label}<ChevronRight size={15}/></a>})}</aside></>}
 {searchOpen&&<><button className="br-search-scrim" aria-label="Close search" onClick={()=>setSearchOpen(false)}/><section className="br-bottom-search" role="dialog" aria-modal="true" aria-label="Search the app"><div className="br-search-grabber"/><div className="br-search-title"><strong>Search The Bride</strong><button onClick={()=>setSearchOpen(false)} aria-label="Close search"><X size={18}/></button></div><label className="br-search-field"><Search size={18}/><input autoFocus data-overlay-initial-focus value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Search sermons, pages, prayer..."/><button onClick={()=>setSearchQuery('')} aria-label="Clear search"><X size={15}/></button></label><div className="br-search-results">{results.map(x=><a key={x.href} href={x.href}>{x.label}<ChevronRight size={16}/></a>)}{results.length===0&&<p>No matching pages. Try another search.</p>}</div></section></>}

 </div>;
}
