'use client';
import { useEffect, useRef, useState } from 'react';
import { AudioLines, BookOpen, Bookmark, CalendarDays, ChevronRight, CircleHelp, Headphones, Heart, Home, Library, Menu, MessageCircle, Mic2, Moon, Music2, Pause, Play, Search, Send, Settings2, Sparkles, Volume2, Waves, X } from 'lucide-react';
import BibleReader from '@/components/BibleReader';

const nav = [
  { label: 'Home', icon: Home }, { label: 'Live', icon: Headphones }, { label: 'Bible', icon: BookOpen },
  { label: 'Sermons', icon: Mic2 }, { label: 'Library', icon: Library }, { label: 'Events', icon: CalendarDays },
  { label: 'Prayer', icon: Heart }, { label: 'Community', icon: MessageCircle }
];
const moods = [
  { name: 'Quiet moments', note: 'Slow down and be still', hue: 'lavender', icon: '✧' },
  { name: 'Praise & joy', note: 'Celebrate with gratitude', hue: 'rose', icon: '♫' },
  { name: 'Deep worship', note: 'Make room for His presence', hue: 'blue', icon: '☼' },
  { name: 'Focus & study', note: 'A soundtrack for reflection', hue: 'amber', icon: '⌁' }
];
export default function HomePage() {
  const [active, setActive] = useState('Home');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => { const saved = window.localStorage.getItem('bride-theme'); if (saved === 'light' || saved === 'dark') setTheme(saved); }, []);
  const toggleTheme = () => setTheme(current => { const next = current === 'dark' ? 'light' : 'dark'; window.localStorage.setItem('bride-theme', next); return next; });
  const [playing, setPlaying] = useState(false);
  const [streamStatus, setStreamStatus] = useState('Ready to listen');
  const [volume, setVolume] = useState(0.8);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [streamUrl, setStreamUrl] = useState('');
  useEffect(() => { let active = true; fetch('/api/broadcast', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(data => { if (active && typeof data?.streamUrl === 'string') setStreamUrl(data.streamUrl); }).catch(() => undefined); return () => { active = false; }; }, []);
  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) { audio.pause(); setPlaying(false); setStreamStatus('Paused'); return; }
    if (!streamUrl) { setStreamStatus('No radio stream has been configured yet. Ask an administrator to add the stream URL.'); return; }
    try { audio.volume = volume; await audio.play(); setPlaying(true); setStreamStatus('Connecting to In His Presence…'); }
    catch { setPlaying(false); setStreamStatus('Unable to play this stream. Check the stream URL and connection.'); }
  };
  const handleVolume = (value: number) => { setVolume(value); if (audioRef.current) audioRef.current.volume = value; };
  const [saved, setSaved] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  useEffect(() => {
    if (!mobileMenu) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileMenu(false); };
    const closeOnDesktop = () => { if (window.innerWidth > 800) setMobileMenu(false); };
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeOnDesktop);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeOnDesktop);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenu]);
  const [sent, setSent] = useState(false);
  const [phosMessages, setPhosMessages] = useState<{role:'user'|'assistant';content:string}[]>([{role:'assistant',content:"Hello, I’m PHOS. I can help you explore Scripture, find a sermon, or reflect on a question. What would you like to explore?"}]);
  const [phosInput, setPhosInput] = useState('');
  const [phosBusy, setPhosBusy] = useState(false);
  const [phosError, setPhosError] = useState('');
  const [libraryFilter, setLibraryFilter] = useState('All');
  const [savedItems, setSavedItems] = useState(['Amazing Grace', 'The Secret Place', 'Psalm 91 — A Prayer of Trust']);
  return <main className="app-shell" data-theme={theme}>
    <audio ref={audioRef} src={streamUrl || undefined} preload="none" onPlaying={()=>{setPlaying(true);setStreamStatus('Playing In His Presence');}} onPause={()=>setPlaying(false)} onWaiting={()=>setStreamStatus('Buffering stream…')} onError={()=>{setPlaying(false);setStreamStatus('Stream unavailable. Check the configured audio URL.');}} />
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/><div className="grain"/>
    <aside id="primary-navigation" aria-label="Main navigation" className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Waves size={21}/></div><div><b>THE BRIDE</b><span>ONLINE RADIO</span></div><button className="icon-btn close-menu" onClick={()=>setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="side-label">YOUR SPACE</div>
      <nav className="side-nav">{nav.map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${active===item.label?'selected':''}`} onClick={()=>{setActive(item.label);setMobileMenu(false)}}><Icon size={18}/><span>{item.label}</span>{item.label==='Live'&&<i className="live-dot"/>}</button>})}</nav>
      <div className="sidebar-bottom"><div className="side-label">A QUIET SPACE</div><div className="sidebar-note"><Sparkles size={16}/><p>A little space for your faith to breathe.</p></div></div>
    </aside>
    {mobileMenu&&<button className="scrim" onClick={()=>setMobileMenu(false)} aria-label="Close navigation"/>}
    <section className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileMenu(true)} aria-label="Open menu" aria-controls="primary-navigation" aria-expanded={mobileMenu}><Menu size={20}/></button><div className="breadcrumb">Your sanctuary <span>/</span> <b>{active}</b></div><div className="top-actions"><button className="search-pill" onClick={()=>document.getElementById('discover')?.scrollIntoView({behavior:'smooth'})}><Search size={16}/><span>Search music, messages...</span><kbd>⌘ K</kbd></button><button className="icon-btn theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>{theme === 'dark' ? <Moon size={18}/> : <Sparkles size={18}/>}</button></div></header>
      <div className="content-wrap">
        {active === 'Live' ? <section className="listen-page"><div className="listen-hero"><div className="listen-hero-shade"/><div className="listen-hero-content"><div className="page-kicker"><span className="live-dot"/> THE BRIDE ONLINE RADIO · LIVE AUDIO</div><p className="listen-overline">A PLACE TO BE STILL</p><h1>In His <em>Presence.</em></h1><p className="listen-intro">Pause the noise. Settle your heart. Make room for worship, wherever you are.</p><div className="listen-player"><button className="listen-main-play" onClick={()=>void togglePlayback()} aria-label={playing?'Pause In His Presence':'Play In His Presence'}>{playing?<Pause size={25} fill="currentColor"/>:<Play size={25} fill="currentColor"/>}</button><div className="listen-player-copy"><b>{playing?'You are listening live':'Listen live'}</b><span>{streamStatus}</span></div><span className="listen-live-pill"><i/> ON AIR</span></div><label className="listen-volume"><Volume2 size={16}/><span>Volume</span><input aria-label="Stream volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={e=>handleVolume(Number(e.target.value))}/></label></div></div><div className="listen-below"><div><span className="page-kicker">A MOMENT FOR YOUR SOUL</span><h2>Be still. Breathe. <em>Worship.</em></h2><p>Let the music create a little space for prayer, reflection, and the presence of God.</p></div><div className="listen-scripture"><span>TODAY’S SCRIPTURE</span><blockquote>“Be still, and know that I am God.”</blockquote><small>PSALM 46:10</small></div></div></section> : active === 'Bible' ? <BibleReader /> : active === 'Sermons' ? <section className="content-page"><div className="page-kicker">TEACHING · ENCOURAGEMENT · DISCIPLESHIP</div><h1>Messages that <em>stay with you.</em></h1><p className="page-intro">Explore teachings for every season of your walk with God.</p><div className="sermon-feature"><div className="sermon-art"><AudioLines size={46}/><span>THE WORD</span></div><div><span className="feature-tag">FEATURED MESSAGE</span><h2>Grace for the Journey</h2><p>A reminder that you do not walk alone, even in uncertain seasons.</p><small>FEATURED COLLECTION · 28 MIN</small><button className="primary-btn" onClick={()=>{setActive('Live');}}> <Play size={15} fill="currentColor"/> Explore listening</button></div></div><div className="page-toolbar"><div><h2>Recent messages</h2><p>Curated teachings and reflections.</p></div><span className="subtle-count">6 MESSAGES</span></div><div className="sermon-list">{[{t:'The Secret Place',s:'Prayer & intimacy with God',d:'32 min',n:'01'},{t:'Faith in the Waiting',s:'Trusting God through every season',d:'24 min',n:'02'},{t:'A Heart of Worship',s:'Living a life of praise',d:'41 min',n:'03'},{t:'Grace for Today',s:'The gift of daily grace',d:'18 min',n:'04'},{t:'Rooted and Grounded',s:'Growing in the Word',d:'36 min',n:'05'},{t:'The Power of Hope',s:'An anchor for the soul',d:'27 min',n:'06'}].map(m=><article className="sermon-row" key={m.n}><span className="sermon-number">{m.n}</span><div><b>{m.t}</b><small>{m.s}</small></div><span className="sermon-duration">{m.d}</span><button className="round-btn" onClick={()=>setSavedItems(old=>old.includes(m.t)?old:[...old,m.t])} aria-label={'Save '+m.t}><Bookmark size={16}/></button><button className="play-circle" onClick={()=>setActive('Live')} aria-label={'Play '+m.t}><Play size={15} fill="currentColor"/></button></article>)}</div></section> : active === 'Library' ? <section className="content-page"><div className="page-kicker">YOUR PERSONAL COLLECTION</div><h1>Your faith, <em>kept close.</em></h1><p className="page-intro">The messages, moments, and resources you choose to keep.</p><div className="library-summary"><div><span>SAVED ITEMS</span><strong>{savedItems.length.toString().padStart(2,'0')}</strong></div><div><span>COLLECTIONS</span><strong>03</strong></div><div><span>RECENTLY OPENED</span><strong>Today</strong></div></div><div className="page-toolbar"><div><h2>Saved for you</h2><p>Your personal listening and reading shelf.</p></div><div className="tab-pills">{['All','Messages','Scripture'].map(t=><button className={libraryFilter===t?'active':''} onClick={()=>setLibraryFilter(t)} key={t}>{t}</button>)}</div></div><div className="library-list">{savedItems.filter((item)=>libraryFilter==='All'||(libraryFilter==='Scripture'?item.includes('Psalm'):!item.includes('Psalm'))).map((item,i)=><article className="library-row" key={item}><div className="library-cover"><BookOpen size={19}/></div><div><b>{item}</b><small>{item.includes('Psalm')?'Scripture & reflection':'Saved message · The Bride collection'}</small></div><button className="text-link" onClick={()=>setSavedItems(old=>old.filter(x=>x!==item))}>Remove</button></article>)}{savedItems.length===0&&<p className="empty-state">Your library is ready for the things you choose to save.</p>}</div></section> : active === 'Events' ? <EventsPage /> : active === 'Prayer' ? <PrayerPage /> : active === 'Community' ? <CommunityPage /> : <>
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> A MOMENT OF PEACE</div><h1>Make room for <em>His presence.</em></h1><p className="subheading">Take a breath. You're right where you need to be.</p></div><div className="verse-chip"><span>✧ TODAY'S REFLECTION</span><p>“Be still, and know that I am God.”</p><small>PSALM 46:10 · NKJV</small></div></section>
        <section className="hero-card"><div className="hero-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-sun"/><div className="hero-art-label">A MOMENT TO WORSHIP</div><div className="hero-art-bottom"><span>01</span><span>GRACE THAT FINDS US</span></div></div><div className="hero-copy"><div className="feature-tag"><Sparkles size={13}/> FEATURED LISTENING</div><h2>Amazing<br/><em>Grace.</em></h2><p>A timeless reminder that grace meets us exactly where we are, and leads us into something beautiful.</p><div className="hero-buttons"><button className="primary-btn" onClick={()=>{setActive('Live'); void togglePlayback();}}><Play size={16} fill="currentColor"/> Listen to feature</button><button className={`round-btn ${saved?'is-saved':''}`} onClick={()=>setSaved(!saved)} aria-label="Save Amazing Grace"><Bookmark size={17} fill={saved?'currentColor':'none'}/></button></div><div className="hero-meta"><span>WORSHIP COLLECTION</span><span>•</span><span>12 MIN LISTEN</span></div></div><div className="hero-glow"/></section>
        <section className="section-block" id="discover"><div className="section-heading"><div><div className="eyebrow">FIND YOUR SOUND</div><h2>Unlimited music for every <em>mood & moment.</em></h2></div><button className="text-link" onClick={()=>setActive('Live')}>Explore all <ChevronRight size={16}/></button></div><div className="mood-grid">{moods.filter(m=>m.name.toLowerCase().includes(query.toLowerCase())||m.note.toLowerCase().includes(query.toLowerCase())).map(m=><button className={`mood-card ${m.hue}`} key={m.name} onClick={()=>{setActive('Live');void togglePlayback();}}><span className="mood-symbol">{m.icon}</span><span className="mood-title">{m.name}</span><span className="mood-note">{m.note}</span><span className="mood-arrow"><ChevronRight size={17}/></span></button>)}</div>
        <div className="search-inline"><Search size={15}/><input aria-label="Filter moods" placeholder="Find a mood or moment..." value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button onClick={()=>setQuery('')}><X size={14}/></button>}</div></section>
        <section className="lower-grid"><div className="live-card live-card-clickable" role="button" tabIndex={0} onClick={()=>setActive('Live')} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setActive('Live');}}}><div className="live-top"><span className="live-indicator"><i/> ON AIR</span><span className="tiny-label">IN HIS PRESENCE</span></div><div className="live-visual"><div className="equalizer"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><AudioLines size={42}/></div><div className="live-info"><div><h3>In His Presence</h3><p>Live audio worship and reflection</p><small className="stream-status" role="status">{streamStatus}</small></div><button className="play-circle" onClick={e=>{e.stopPropagation();void togglePlayback();}} aria-label={playing?'Pause radio':'Play radio'}>{playing?<Pause size={19} fill="currentColor"/>:<Play size={19} fill="currentColor"/>}</button></div><div className="live-foot"><span><span className="live-dot"/> {playing?'PLAYING LIVE':streamStatus.toUpperCase()}</span><label className="volume-control"><Volume2 size={14}/><input aria-label="Radio volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={e=>handleVolume(Number(e.target.value))}/></label></div></div>
        <div className="alex-card"><div className="alex-orb"><Sparkles size={23}/><span/></div><div className="alex-content"><div className="feature-tag">YOUR AI COMPANION</div><h3>Meet PHOS<span>✦</span></h3><p>A thoughtful companion for exploring Scripture, finding a message, or shaping your next moment of reflection.</p><button className="alex-link" onClick={()=>setAgentOpen(true)}>Talk with PHOS <ChevronRight size={16}/></button></div><div className="alex-watermark">PHOS</div></div></section>
        <section className="bottom-note"><div className="note-icon"><Heart size={17}/></div><div><b>A community rooted in faith.</b><span>More than a radio. A place to listen, grow, pray, and belong.</span></div><button onClick={()=>setActive('Community')}>Discover community <ChevronRight size={15}/></button></section>
        <footer><span>© 2026 THE BRIDE ONLINE RADIO</span><span>MADE FOR MOMENTS THAT MATTER <span className="footer-star">✦</span></span></footer>
        </>}
      </div>
    </section>
    <div className="mini-player"><div className="mini-art"><Waves size={18}/></div><div className="mini-track"><b>In His Presence</b><span>The Bride Online Radio</span></div><span className="mini-live"><i/> LIVE</span><button className="mini-play" onClick={()=>void togglePlayback()} aria-label={playing?'Pause':'Play'}>{playing?<Pause size={17} fill="currentColor"/>:<Play size={17} fill="currentColor"/>}</button><div className="mini-volume"><Volume2 size={16}/><input aria-label="Mini-player volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={e=>handleVolume(Number(e.target.value))}/></div></div>
    <nav className="mobile-bottom">{nav.slice(0,5).map(item=>{const Icon=item.icon;return <button key={item.label} className={active===item.label?'active':''} onClick={()=>setActive(item.label)}><Icon size={19}/><span>{item.label}</span></button>})}</nav>
    {agentOpen&&<div className="modal-backdrop" onClick={()=>setAgentOpen(false)}><div className="alex-modal alex-chat-modal" onClick={e=>e.stopPropagation()}><button className="icon-btn modal-close" onClick={()=>setAgentOpen(false)} aria-label="Close PHOS"><X size={18}/></button><div className="alex-chat-heading"><div className="alex-orb modal-orb"><Sparkles size={23}/></div><div><div className="feature-tag">PHOS · YOUR AI COMPANION</div><h2>What’s on your heart?</h2><p>Scripture discovery, Christian learning and thoughtful reflection.</p></div></div><div className="alex-conversation" aria-live="polite">{phosMessages.map((message,index)=><div key={index} className={`alex-message ${message.role==='user'?'from-user':'from-alex'}`}><span>{message.role==='user'?'You':'PHOS'}</span><p>{message.content}</p></div>)}{phosBusy&&<div className="alex-message from-alex"><span>PHOS</span><p className="typing-indicator">PHOS is thinking…</p></div>}</div>{phosError&&<p className="alex-error" role="alert">{phosError}</p>}<form className="chat-input" onSubmit={async e=>{e.preventDefault();const text=phosInput.trim();if(!text||phosBusy)return;const next=[...phosMessages,{role:'user' as const,content:text}];setPhosMessages(next);setPhosInput('');setPhosError('');setPhosBusy(true);try{const response=await fetch('/api/phos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next.slice(-20)})});const data=await response.json();if(!response.ok)throw new Error(data.error||'PHOS could not respond.');setPhosMessages(current=>[...current,{role:'assistant',content:data.answer}]);}catch(error){setPhosError(error instanceof Error?error.message:'Unable to reach PHOS.');}finally{setPhosBusy(false);}}}><input value={phosInput} onChange={e=>setPhosInput(e.target.value)} placeholder="Ask PHOS a question..." aria-label="Message PHOS" maxLength={4000}/><button type="submit" disabled={!phosInput.trim()||phosBusy} aria-label="Send message"><Send size={17}/></button></form><small className="modal-footnote">AI responses require a server-side OpenAI API key. PHOS is an informational companion, not a substitute for pastoral or professional care.</small></div></div>}
  </main>;
}


function EventsPage() {
  const [filter, setFilter] = useState('All');
  const events = [
    { day: '24', month: 'DEC', title: 'Christmas Eve Worship Night', type: 'Worship', time: '7:00 PM GMT', place: 'Live online broadcast', desc: 'An evening of worship, Scripture and gratitude.' },
    { day: '27', month: 'DEC', title: 'Sunday Word & Prayer', type: 'Teaching', time: '9:00 AM GMT', place: 'In His Presence', desc: 'Begin the week with a message and guided prayer.' },
    { day: '31', month: 'DEC', title: 'A Night of Thanksgiving', type: 'Worship', time: '8:00 PM GMT', place: 'Live online broadcast', desc: 'Reflect on the year and welcome a new season in faith.' },
    { day: '04', month: 'JAN', title: 'Foundations of Faith', type: 'Teaching', time: '5:30 PM GMT', place: 'Digital gathering', desc: 'A practical Bible study for growing believers.' },
  ];
  const [registered, setRegistered] = useState<string[]>([]);
  return <section className="content-page">
    <div className="page-kicker">GATHER · GROW · WORSHIP</div><h1>Moments to <em>come together.</em></h1><p className="page-intro">Find broadcasts, Bible studies and gatherings for the days ahead.</p>
    <div className="events-hero"><div><span className="feature-tag">UPCOMING GATHERINGS</span><h2>Faith is better <em>shared.</em></h2><p>Make room in your week for worship, teaching and community.</p></div><div className="events-orbit">✦<span>THE BRIDE</span></div></div>
    <div className="page-toolbar"><div><h2>Upcoming events</h2><p>Times shown in Ghana time (GMT).</p></div><div className="tab-pills">{['All','Worship','Teaching'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x}</button>)}</div></div>
    <div className="event-list">{events.filter(e=>filter==='All'||e.type===filter).map(e=><article className="event-card" key={e.title}><div className="event-date"><b>{e.day}</b><span>{e.month}</span></div><div className="event-info"><span className="feature-tag">{e.type}</span><h3>{e.title}</h3><p>{e.desc}</p><small><span>◷ {e.time}</span><span>⌖ {e.place}</span></small></div><button className={`primary-btn event-register ${registered.includes(e.title)?'registered':''}`} onClick={()=>setRegistered(old=>old.includes(e.title)?old.filter(x=>x!==e.title):[...old,e.title])}>{registered.includes(e.title)?'Registered ✓':'Remind me'}</button></article>)}</div>
    <p className="sample-note">Event listings are sample content until connected to the ministry's event database.</p>
  </section>;
}

function PrayerPage() {
  const [category, setCategory] = useState('Prayer request');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [privateRequest, setPrivateRequest] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (message.trim().length < 8) return; setSubmitted(true); setMessage(''); setName(''); };
  return <section className="content-page">
    <div className="page-kicker">YOU ARE NOT ALONE</div><h1>A place to <em>be heard.</em></h1><p className="page-intro">Share what is on your heart. Our prayer team can stand with you in faith.</p>
    <div className="prayer-layout"><div className="prayer-aside"><div className="prayer-symbol">♡</div><span className="feature-tag">A MOMENT OF STILLNESS</span><h2>“Cast all your care upon him; for he careth for you.”</h2><p className="scripture-ref">1 PETER 5:7 · KJV</p><div className="prayer-promise"><b>Your request matters.</b><span>Choose whether your request is private. Please avoid sharing passwords, financial details or other sensitive information.</span></div></div>
    <form className="prayer-form" onSubmit={submit}><span className="feature-tag">PRAYER & CARE</span><h2>How can we pray with you?</h2><label>What would you like to share?<select value={category} onChange={e=>setCategory(e.target.value)}><option>Prayer request</option><option>Thanksgiving</option><option>Pastoral care</option><option>Encouragement</option></select></label><label>Your name (optional)<input value={name} onChange={e=>setName(e.target.value)} placeholder="How should we address you?" maxLength={80}/></label><label>Your message<textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="Share only what you feel comfortable sharing…" rows={5} maxLength={1500} required minLength={8}/><small>{message.length}/1500</small></label><label className="privacy-choice"><input type="checkbox" checked={privateRequest} onChange={e=>setPrivateRequest(e.target.checked)}/> Keep this request private to the prayer team</label><button className="primary-btn" type="submit">Send prayer request <span>↗</span></button>{submitted&&<p className="form-success">Thank you for sharing. This demo has recorded your submission locally; it has not yet been sent to a prayer team.</p>}</form></div>
  </section>;
}

function CommunityPage() {
  const [tab, setTab] = useState('Updates');
  const [reaction, setReaction] = useState<string[]>([]);
  const posts = [
    { id:'welcome', author:'The Bride Ministry', tag:'ANNOUNCEMENT', date:'Welcome', title:'Welcome to our community', body:'This is a space to encourage one another, share ministry updates and grow together in faith. Let kindness guide every conversation.' },
    { id:'verse', author:'Daily encouragement', tag:'SCRIPTURE', date:'Today', title:'A word for the journey', body:'“Be still, and know that I am God.” — Psalm 46:10 (KJV). Take a moment today to pause, breathe and make room for quiet reflection.' },
    { id:'worship', author:'Worship desk', tag:'WORSHIP', date:'This week', title:'What are you listening to?', body:'Share a worship song or hymn that has encouraged you recently. Keep recommendations respectful and uplifting.' },
  ];
  return <section className="content-page"><div className="page-kicker">ONE BODY · MANY STORIES</div><h1>Growing <em>together.</em></h1><p className="page-intro">A thoughtful community space for encouragement, ministry news and shared faith.</p>
    <div className="community-banner"><div className="community-avatars"><span>A</span><span>B</span><span>C</span><span>+</span></div><div><b>A community shaped by grace.</b><p>Encourage one another and keep the conversation uplifting.</p></div><div className="community-glow">✧</div></div>
    <div className="page-toolbar"><div><h2>Community board</h2><p>Updates and reflections from the ministry.</p></div><div className="tab-pills">{['Updates','Scripture','Worship'].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}</div></div>
    <div className="community-feed">{posts.filter(p=>tab==='Updates'||(tab==='Scripture'?p.tag==='SCRIPTURE':p.tag==='WORSHIP')).map(p=><article className="community-post" key={p.id}><div className="post-head"><div className="post-avatar">{p.author.charAt(0)}</div><div><b>{p.author}</b><small>{p.date}</small></div><span className="post-tag">{p.tag}</span></div><h3>{p.title}</h3><p>{p.body}</p><div className="post-actions"><button onClick={()=>setReaction(old=>old.includes(p.id)?old.filter(x=>x!==p.id):[...old,p.id])}>{reaction.includes(p.id)?'♥ Encouraged':'♡ Encourage'}</button><span>Community guidelines apply</span></div></article>)}</div>
    <p className="sample-note">Community posts and reactions are demonstration data stored in this browser session. Public posting, moderation and reporting will be connected during backend integration and security testing.</p>
  </section>;
}