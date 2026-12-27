import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ProfileEditor from './ProfileEditor';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/profile');

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, bio, role, avatar_url, created_at')
    .eq('id', user.id)
    .maybeSingle();

  return <ProfileEditor
    userId={user.id}
    email={user.email ?? ''}
    displayName={profile?.display_name ?? String(user.user_metadata?.display_name ?? '')}
    bio={profile?.bio ?? ''}
    avatarUrl={profile?.avatar_url ?? ''}
    role={profile?.role ?? 'member'}
    joinedAt={profile?.created_at ?? user.created_at}
  />;
}
