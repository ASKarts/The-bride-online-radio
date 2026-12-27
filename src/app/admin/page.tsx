import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ShieldCheck,Radio,Mic2,CalendarDays,HeartHandshake,MessageSquare,Users,Settings,ArrowUpRight,Newspaper} from 'lucide-react';
import BroadcastSettings from './BroadcastSettings';
export const dynamic='force-dynamic';

export default async function AdminPage(){
 let supabase;try{supabase=await createClient()}catch{redirect('/login?next=/admin')}
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login?next=/admin');
 const {data:profile}=await supabase.from('profiles').select('display_name,role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','editor','prayer_team','moderator'].includes(profile.role||''))redirect('/');
 const [events,prayers,posts,sermons,announcements,profiles]=await Promise.all([
  supabase.from('ministry_events').select('id',{count:'exact',head:true}),
  supabase.from('prayer_requests').select('id',{count:'exact',head:true}).eq('status','new'),
  supabase.from('community_posts').select('id',{count:'exact',head:true}).eq('status','pending'),
  supabase.from('sermons').select('id',{count:'exact',head:true}),
  supabase.from('announcements').select('id',{count:'exact',head:true}),
  profile.role==='admin'?supabase.from('profiles').select('id',{count:'exact',head:true}):Promise.resolve({count:null})
 ]);
 const cards=[
  {label:'Sermon library',value:sermons.count??'—',note:'Messages in the library',icon:Mic2,href:'/admin/content'},
  {label:'Upcoming & past events',value:events.count??'—',note:'Ministry events',icon:CalendarDays,href:'/admin/content'},
  {label:'New prayer requests',value:prayers.count??'—',note:'Restricted prayer-team queue',icon:HeartHandshake,href:'/admin/content'},
  {label:'Posts awaiting review',value:posts.count??'—',note:'Community moderation',icon:MessageSquare,href:'/admin/content'},
  {label:'Announcements',value:announcements.count??'—',note:'Published and draft notices',icon:Newspaper,href:'/admin/content'},
  {label:'Registered profiles',value:profile.role==='admin'?(profiles.count??'—'):'—',note:'Administrator visibility',icon:Users,href:'#access'}
 ];
 const modules=[
  {title:'Sermons & audio',description:'Add recorded messages, update descriptions and control publication.',icon:Mic2,href:'/admin/content'},
  {title:'Programmes & schedule',description:'Maintain the radio programme timetable and presenter details.',icon:Radio,href:'/admin/content'},
  {title:'Events',description:'Publish ministry events, locations and registration information.',icon:CalendarDays,href:'/admin/content'},
  {title:'Announcements',description:'Publish notices and ministry updates for listeners.',icon:Newspaper,href:'/admin/content'},
  {title:'Prayer requests',description:'Handle private requests through the restricted prayer-team queue.',icon:HeartHandshake,href:'/admin/content'},
  {title:'Community moderation',description:'Review submissions before they appear publicly.',icon:MessageSquare,href:'/admin/content'}
 ];
 return <main className="admin-dashboard"><div className="admin-page-wrap">
  <header className="admin-welcome"><div><span className="admin-eyebrow"><ShieldCheck size={14}/> MINISTRY CONTROL ROOM</span><h1>Good to see you, {profile.display_name||'team member'}.</h1><p>Manage the station, ministry content and community from one workspace.</p></div><div className="admin-role-chip">{profile.role.replace('_',' ')} access</div></header>
  <section className="admin-stat-grid" aria-label="Ministry overview">{cards.map(card=>{const Icon=card.icon;return <Link href={card.href} key={card.label} className="admin-stat-card"><span className="admin-stat-icon"><Icon size={19}/></span><strong>{card.value}</strong><span>{card.label}</span><small>{card.note}</small></Link>})}</section>
  <div className="admin-section-title-row"><div><span className="admin-eyebrow">WORKSPACE</span><h2>Manage the ministry</h2></div><Link href="/admin/content" className="admin-text-link">Open content studio <ArrowUpRight size={15}/></Link></div>
  <section className="admin-module-grid">{modules.map(module=>{const Icon=module.icon;return <Link href={module.href} key={module.title} className="admin-module-card"><span className="admin-module-icon"><Icon size={20}/></span><span className="admin-module-copy"><strong>{module.title}</strong><small>{module.description}</small></span><ArrowUpRight size={16}/></Link>})}</section>
  {profile.role==='admin'&&<><div className="admin-section-title-row admin-broadcast-title"><div><span className="admin-eyebrow">ON AIR MANAGEMENT</span><h2>Broadcast control</h2></div></div><BroadcastSettings/></>}
  <section className="admin-access-note" id="access"><div><Settings size={18}/><div><strong>Access and security</strong><p>New accounts begin as members. Only an existing trusted administrator should grant staff roles. Server-side permissions protect all management actions.</p></div></div><span>Signed in as {user.email}</span></section>
  <footer className="admin-footer"><span>THE BRIDE ONLINE RADIO</span><Link href="/">Return to public app</Link></footer>
 </div></main>
}
