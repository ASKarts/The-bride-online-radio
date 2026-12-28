import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ShieldCheck,Radio,Mic2,CalendarDays,HeartHandshake,MessageSquare,Newspaper,ArrowUpRight,Users} from 'lucide-react';
import BroadcastSettings from './BroadcastSettings';
export const dynamic='force-dynamic';

const sections=[
 {title:'Publishing',description:'Manage the material people see in the app.',items:[
  {label:'Sermons',detail:'Recorded messages and teaching',kind:'sermons',icon:Mic2},
  {label:'Programme schedule',detail:'Weekly radio programmes',kind:'schedule',icon:CalendarDays},
  {label:'Events',detail:'Upcoming ministry gatherings',kind:'events',icon:Users},
  {label:'Announcements',detail:'Official ministry updates',kind:'announcements',icon:Newspaper}
 ]},
 {title:'Community care',description:'Review submissions with the right level of care.',items:[
  {label:'Prayer requests',detail:'Private prayer-team queue',kind:'prayer_requests',icon:HeartHandshake},
  {label:'Community moderation',detail:'Review posts before publication',kind:'community_posts',icon:MessageSquare}
 ]}
];
export default async function AdminPage(){
 let supabase;try{supabase=await createClient()}catch{redirect('/login?next=/admin')}
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login?next=/admin');
 const {data:profile}=await supabase.from('profiles').select('display_name,role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','editor','prayer_team','moderator'].includes(profile.role||''))redirect('/');
 return <main className="admin-dashboard"><div className="admin-page-wrap">
  <header className="admin-welcome"><div><span className="admin-eyebrow"><ShieldCheck size={14}/> MINISTRY WORKSPACE</span><h1>Welcome, {profile.display_name||'team member'}.</h1><p>Choose a section to manage. Only tools permitted for your role are available.</p></div><div className="admin-role-chip">{profile.role.replace('_',' ')} access</div></header>
  <section className="admin-workspace-section"><div className="admin-section-title-row"><div><span className="admin-eyebrow">PUBLISHING</span><h2>Ministry content</h2><p>Keep the app's published information up to date.</p></div></div><div className="admin-section-list">{sections[0].items.map(item=>{const Icon=item.icon;return <Link key={item.kind} href={'/admin/content?kind='+item.kind} className="admin-section-link"><span className="admin-section-icon"><Icon size={19}/></span><span className="admin-section-copy"><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowUpRight size={16}/></Link>})}</div></section>
  <section className="admin-workspace-section"><div className="admin-section-title-row"><div><span className="admin-eyebrow">COMMUNITY</span><h2>Care & moderation</h2><p>Handle community submissions responsibly.</p></div></div><div className="admin-section-list">{sections[1].items.map(item=>{const Icon=item.icon;return <Link key={item.kind} href={'/admin/content?kind='+item.kind} className="admin-section-link"><span className="admin-section-icon"><Icon size={19}/></span><span className="admin-section-copy"><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowUpRight size={16}/></Link>})}</div></section>
  {profile.role==='admin'&&<section className="admin-workspace-section" id="broadcast"><div className="admin-section-title-row"><div><span className="admin-eyebrow">ON AIR</span><h2>Broadcast settings</h2><p>Control the station's live status and stream connection.</p></div></div><BroadcastSettings/></section>}
  <section className="admin-access-note"><div><ShieldCheck size={18}/><div><strong>Account & permissions</strong><p>Your role controls which management actions are available. Role changes are restricted to trusted administrators.</p></div></div><span>Signed in as {user.email}</span></section>
  <footer className="admin-footer"><span>THE BRIDE ONLINE RADIO</span><Link href="/">Return to public app</Link></footer>
 </div></main>
}
