import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', origin));

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const staffRoles = ['admin', 'editor', 'moderator', 'prayer_team'];
  return NextResponse.redirect(new URL(
    profile?.role && staffRoles.includes(profile.role) ? '/admin' : '/profile',
    origin
  ));
}
