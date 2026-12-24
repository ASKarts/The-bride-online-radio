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
    { label: 'Events', value: events.count ?? 'â€”', note: 'Manage ministry programmes', icon: CalendarDays },
    { label: 'New prayer requests', value: praye¶»§q«^