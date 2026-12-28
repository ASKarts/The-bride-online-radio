import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ShieldCheck,Mic2,CalendarDays,HeartHandshake,MessageSquare,Newspaper,ArrowUpRight,Users,ChevronDown} from 'lucide-react';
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
function SectionLinks({items}:{items:typeof publishing}) {
 return <div className="admin-section-list">{items.map(item=>{const Icon=item.icon;return <Link key={item.kind} href={'/admin/content?kind='+item.kind} className="admin-section-link"><span className="admin-section-icon"><Icon size={19}/></span><span className="admin-section-copy"><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowUpRight size={16}/></Link>})}</div>;
}
export default async function AdminPage(){
 let supabase;try{supabase=await createClient()}catch{redirect('/login?next=/admin')}
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login?next=/admin');
 const {data:profile}=await supabase.from('profiles').select('display_name,role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','editor','prayer_team','moderator'].includes(profile.role||''))redirect('/');
 return <main className="admin-dashboard"><div className="admin-page-wrap">
  <header className="admin-welcome"><div><span className="admin-eyebrow"><ShieldCheck size={14}/> ADMIN</span><h1>Workspace</h1><p>Your ministry tools, organised by task.</p></div><div className="admin-role-chip">{profile.role.replace('_',' ')} access</div></header>
  <details className="admin-workspace-section admin-section-card" open><summary className="admin-section-summary"><span><span className="admin-eyebrow">PUBLISHING</span><strong>Content</strong><small>Publish and update app information.</small></span><ChevronDown size={18}/></summary><SectionLinks items={publishing}/></details>
  <details className="admin-workspace-section admin-section-card"><summary className="admin-section-summary"><span><span className="admin-eyebrow">COMMUNITY</span><strong>Community care</strong><small>Review private requests and community posts.</small></span><ChevronDown size={18}/></summary><SectionLinks items={community}/></details>
  {profile.role==='admin'&&<details className="admin-workspace-section admin-section-card"><summary className="admin-section-summary"><span><span className="admin-eyebrow">ON AIR</span><strong>Broadcast settings</strong><small>Manage stream connection and live status.</small></span><ChevronDown size={18}/></summary><BroadcastSettings/></details>}
  <section className="admin-access-note"><div><ShieldCheck size={18}/><div><strong>Account</strong><p>Signed in with {profile.role.replace('_',' ')} permissions.</p></div></div><span>{user.email}</span></section>
  <footer className="admin-footer"><span>THE BRIDE ONLINE RADIO</span><Link href="/">Return to public app</Link></footer>
 </div></main>
}
