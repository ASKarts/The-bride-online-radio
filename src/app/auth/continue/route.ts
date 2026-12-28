import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = requestUrl.origin;
  const requestedNext = requestUrl.searchParams.get('next');
  const safeNext = requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//') && !requestedNext.includes('\\') ? requestedNext : null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', origin));

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (safeNext) return NextResponse.redirect(new URL(safeNext, origin));
  const staffRoles = ['admin', 'editor', 'moderator', 'prayer_team'];
  return NextResponse.redirect(new URL(
    profile?.role && staffRoles.includes(profile.role) ? '/admin' : '/profile',
    origin
  ));
}
