import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ShieldCheck,Mic2,CalendarDays,HeartHandshake,MessageSquare,Newspaper,ArrowUpRight,Users,Radio,Settings2,ExternalLink} from 'lucide-react';
import BroadcastSettings from './BroadcastSettings';
export const dynamic='force-dynamic';

const publishing=[
 {label:'Sermons',detail:'Recorded messages and teaching',kind:'sermons',icon:Mic2},
 {label:'Programme schedule',detail:'Weekly radio programmes',kind:'schedule',icon:CalendarDays},
 {label:'Events',detail:'Upcoming ministry gatherings',kind:'events',icon:Users},
 {label:'Announcements',detail:'Official ministry updates',kind:'announcements',icon:Newspaper}
];
const community=[
 {label:'Prayer requests',detail:'Private prayer-team queue',kind:'prayer_requests',icon:HeartHandshake},
 {label:'Community moderation',detail:'Review posts before publication',kind:'community_posts',icon:MessageSquare}
];
function ToolGrid({items}:{items:typeof publishing}) {
 return <div className="admin-tool-grid">{items.map(item=>{const Icon=item.icon;return <Link key={item.kind} href={'/admin/content?kind='+item.kind} className="admin-tool-card"><span className="admin-tool-icon"><Icon size={20}/></span><span className="admin-tool-copy"><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowUpRight size={17}/></Link>})}</div>;
}
export default async function AdminPage(){
 let supabase;try{supabase=await createClient()}catch{redirect('/login?next=/admin')}
 const authResult=await supabase.auth.getUser().catch(()=>null);const user=authResult?.data.user??null;if(!user)redirect('/login?next=/admin');
 const {data:profile}=await supabase.from('profiles').select('display_name,role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','editor','prayer_team','moderator'].includes(profile.role||''))redirect('/');
 const role=profile.role.replace('_',' ');
 return <main className="admin-dashboard admin-workspace-v2"><div className="admin-page-wrap">
  <header className="admin-v2-hero"><div><span className="admin-eyebrow"><ShieldCheck size={14}/> MINISTRY OPERATIONS</span><h1>Good to have you here.</h1><p>Manage the parts of The Bride Online Radio that your role gives you access to.</p></div><div className="admin-v2-role"><span className="admin-v2-role-dot"/><span><small>YOUR ACCESS</small><strong>{role}</strong></span></div></header>
  <section className="admin-v2-quick"><div className="admin-v2-section-head"><div><span className="admin-eyebrow">WORKSPACE</span><h2>What would you like to manage?</h2></div><span className="admin-v2-section-note">Choose a workspace</span></div><ToolGrid items={publishing}/></section>
  <section className="admin-v2-community"><div className="admin-v2-section-head"><div><span className="admin-eyebrow">COMMUNITY CARE</span><h2>People first.</h2><p>Handle requests and keep community spaces respectful.</p></div></div><ToolGrid items={community}/></section>
  {profile.role==='admin'&&<section className="admin-v2-broadcast"><div className="admin-v2-section-head"><div><span className="admin-eyebrow"><Radio size={13}/> BROADCAST CONTROL</span><h2>On air, with clarity.</h2><p>Manage the stream connection and confirm when the station is live.</p></div><span className="admin-v2-live-chip">ADMIN CONTROL</span></div><BroadcastSettings/></section>}
  <section className="admin-v2-account"><div className="admin-v2-account-icon"><Settings2 size={19}/></div><div><strong>Account and permissions</strong><p>Signed in as {user.email}. Your current role is {role}.</p></div><Link href="/profile" aria-label="Open profile"><ExternalLink size={16}/></Link></section>
  <footer className="admin-footer"><span>THE BRIDE ONLINE RADIO</span><Link href="/">Return to public app</Link></footer>
 </div></main>
}
