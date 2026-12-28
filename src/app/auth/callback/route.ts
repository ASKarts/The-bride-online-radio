import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { searchParams, origin } = url;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const requestedType = searchParams.get('type');
  const requestedNext = searchParams.get('next');
  const safeNext = requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//') && !requestedNext.includes('\\') ? requestedNext : null;
  const continueUrl = new URL('/auth/continue', origin);
  if (safeNext) continueUrl.searchParams.set('next', safeNext);
  const allowedTypes = ['signup', 'email', 'recovery', 'invite', 'magiclink', 'email_change'] as const;
  const type = allowedTypes.includes(requestedType as (typeof allowedTypes)[number])
    ? (requestedType as (typeof allowedTypes)[number])
    : 'signup';

  const supabase = await createClient();

  // PKCE confirmation links return a one-time code.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(continueUrl);
  }

  // Supabase email templates may instead return token_hash + type.
  // Verify this directly so confirmation links never land on a blank page.
  if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) return NextResponse.redirect(new URL('/auth/continue', origin));
  }

  return NextResponse.redirect(new URL('/login?error=confirmation', origin));
}
