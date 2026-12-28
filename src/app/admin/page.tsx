import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ShieldCheck, CalendarDays, HeartHandshake, MessageSquare, Users, Radio } from 'lucide-react';
import BroadcastSettings from './BroadcastSettings';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  let supabase;
  try { supabase = await createClient(); } catch { redirect('/login?next=/admin'); }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/admin');

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name,role')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || !['admin', 'editor', 'prayer_team', 'moderator'].includes(profile.role || '')) redirect('/');

  const [events, prayers, posts, profiles] = await Promise.all([
    supabase.from('ministry_events').select('id', { count: 'exact', head: true }),
    supabase.from('prayer_requests').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('community_posts').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    profile.role === 'admin'
      ? supabase.from('profiles').select('id', { count: 'exact', head: true })
      : Promise.resolve({ count: null }),
  ]);

  const cards = [
    { label: 'Ministry events', value: events.count ?? '—', note: 'Records in the ministry calendar', icon: CalendarDays },
    { label: 'New prayer requests', value: prayers.count ?? '—', note: 'Awaiting prayer-team attention', icon: HeartHandshake },
    { label: 'Posts for review', value: posts.count ?? '—', note: 'Community submissions pending', icon: MessageSquare },
    { label: 'Registered profiles', value: profile.role === 'admin' ? (profiles.count ?? '—') : '—', note: 'Visible to administrators', icon: Users },
  ];

  return (
    <main className="admin-shell">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <div className="admin-kicker"><ShieldCheck size={15} /> THE BRIDE · ADMINISTRATION</div>
            <h1 className="admin-title">Control room.</h1>
            <p className="admin-subtitle">Welcome, {profile.display_name || user.email}. Your access level is {profile.role}.</p>
          </div>
          <Link href="/" className="admin-back">Return to the radio ↗</Link>
        </header>

        <section aria-labelledby="admin-overview-title">
          <div className="admin-section-heading">
            <h2 id="admin-overview-title" className="admin-section-title">Platform overview</h2>
            <span className="admin-status">SECURE STAFF ACCESS</span>
          </div>
          <div className="admin-stats">
            {cards.map(card => {
              const Icon = card.icon;
              return (
                <article key={card.label} className="admin-stat">
                  <Icon className="admin-icon" size={20} strokeWidth={1.6} />
                  <div className="admin-number">{card.value}</div>
                  <div className="admin-label">{card.label}</div>
                  <p className="admin-note">{card.note}</p>
                </article>
              );
            })}
          </div>
        </section>

        {profile.role === 'admin' ? (
          <section aria-labelledby="admin-broadcast-title">
            <div className="admin-section-heading">
              <h2 id="admin-broadcast-title" className="admin-section-title">Broadcast operations</h2>
              <span className="admin-status"><Radio size={12} /> ADMIN ONLY</span>
            </div>
            <BroadcastSettings />
          </section>
        ) : (
          <section className="admin-access-note">
            <h2>Staff workspace</h2>
            <p>Your account is authenticated. Broadcast configuration is restricted to administrators.</p>
          </section>
        )}

        <footer className="admin-footer">
          <span>THE BRIDE ONLINE RADIO</span>
          <span>ADMINISTRATIVE ACCESS IS ROLE-GATED</span>
        </footer>
      </div>
    </main>
  );
}
