import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ShieldCheck, Radio, BookOpen, CalendarDays, HeartHandshake, MessageSquare, Users, Settings } from 'lucide-react';
import BroadcastSettings from './BroadcastSettings';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  let supabase;
  try { supabase = await createClient(); } catch { redirect('/login?next=/admin'); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/admin');
  const { data: profile } = await supabase.from('profiles').select('display_name,role').eq('id', user.id).maybeSingle();
  if (!profile || !['admin','editor','prayer_team','moderator'].includes(profile.role || '')) redirect('/');
  const [events, prayers, posts, profiles] = await Promise.all([
    supabase.from('ministry_events').select('id', { count: 'exact', head: true }),
    supabase.from('prayer_requests').select('id', { count: 'exact', head: true }).eq('status','new'),
    supabase.from('community_posts').select('id', { count: 'exact', head: true }).eq('status','pending'),
    profile.role === 'admin' ? supabase.from('profiles').select('id', { count: 'exact', head: true }) : Promise.resolve({count:null}),
  ]);
  const cards = [
    { label: 'Events', value: events.count ?? '—', note: 'Manage ministry programmes', icon: CalendarDays },
    { label: 'New prayer requests', value: prayers.count ?? '—', note: 'Prayer team follow-up', icon: HeartHandshake },
    { label: 'Posts awaiting review', value: posts.count ?? '—', note: 'Community moderation', icon: MessageSquare },
    { label: 'Registered profiles', value: profile.role === 'admin' ? (profiles.count ?? '—') : '—', note: 'Admin access only', icon: Users },
  ];
  const sections = [
    { title: 'Broadcast & streaming', description: 'Manage the In His Presence stream status and broadcast details.', icon: Radio, href: '#broadcast' },
    { title: 'Bible & sermon library', description: 'Organize Scripture resources, sermons and featured collections.', icon: BookOpen, href: '/admin/content' },
    { title: 'Events', description: 'Prepare, publish and update ministry events.', icon: CalendarDays, href: '/admin/content' },
    { title: 'Prayer & care', description: 'Review requests according to the prayer-team access policy.', icon: HeartHandshake, href: '/admin/content' },
    { title: 'Community moderation', description: 'Review member submissions before publication.', icon: MessageSquare, href: '/admin/content' },
    { title: 'Platform settings', description: 'Review platform roles and administrative configuration.', icon: Settings, href: '/admin/content' },
  ];
  return <main className="admin-shell"><div className="admin-container">
    <header className="admin-header"><div><div className="admin-kicker"><ShieldCheck size={15}/> MINISTRY CONTROL ROOM</div><h1 className="admin-title">Administration</h1><p className="admin-subtitle">Welcome, {profile.display_name || user.email}. Role: {profile.role}.</p></div><div className="admin-header-actions"><Link href="/admin/content" className="admin-back">Open content manager →</Link><Link href="/" className="admin-back">← Return to app</Link></div></header>
    <section className="admin-stats">{cards.map(card => { const Icon=card.icon; return <article key={card.label} className="admin-stat"><Icon className="admin-icon" size={21}/><div className="admin-number">{card.value}</div><div className="admin-label">{card.label}</div><p className="admin-note">{card.note}</p></article>})}</section>
    <div className="admin-section-heading"><h2 className="admin-section-title">Ministry management</h2><span className="admin-status">Role-gated access</span></div>
    {profile.role === 'admin' && <BroadcastSettings />}
    <section className="admin-modules">{sections.map(section => {const Icon=section.icon;return <Link href={section.href} key={section.title} className="admin-module"><div className="admin-module-top"><Icon className="admin-icon" size={22}/><span className="admin-arrow">↗</span></div><h3 className="admin-module-title">{section.title}</h3><p className="admin-module-description">{section.description}</p></Link>})}</section>
    <section className="admin-warning"><h3 className="admin-warning-title">Configuration note</h3><p className="admin-warning-copy">This dashboard is the administrative foundation. Other create, edit, delete and moderation workflows require the Milestone 7 SQL migration to be applied and authorized staff roles assigned. No admin role is granted automatically.</p></section>
  </div></main>;
}