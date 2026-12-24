import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const noStore = { headers: { 'Cache-Control': 'no-store, max-age=0' } };

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('broadcast_settings').select('display_name,stream_url,is_live').eq('id', true).maybeSingle();
    if (error) return NextResponse.json({ streamUrl: '', displayName: 'In His Presence', isLive: false }, noStore);
    return NextResponse.json({
      streamUrl: data?.stream_url || '',
      displayName: data?.display_name || 'In His Presence',
      isLive: Boolean(data?.is_live && data?.stream_url)
    }, noStore);
  } catch {
    return NextResponse.json({ streamUrl: '', displayName: 'In His Presence', isLive: false }, noStore);
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Only an administrator can change the radio stream.' }, { status: 403 });

    const body = await request.json();
    const streamUrl = typeof body.streamUrl === 'string' ? body.streamUrl.trim() : '';
    const isLive = Boolean(body.isLive && streamUrl);
    if (streamUrl) {
      let parsed: URL;
      try { parsed = new URL(streamUrl); } catch { return NextResponse.json({ error: 'Enter a valid stream URL.' }, { status: 400 }); }
      if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) {
        return NextResponse.json({ error: 'Use a valid HTTPS stream URL without embedded login details.' }, { status: 400 });
      }
      if (streamUrl.length > 2000) return NextResponse.json({ error: 'The stream URL is too long.' }, { status: 400 });
    }
    const { error } = await supabase.from('broadcast_settings').upsert({
      id: true,
      display_name: 'In His Presence',
      stream_url: streamUrl || null,
      is_live: isLive,
      updated_at: new Date().toISOString(),
      updated_by: user.id
    }, { onConflict: 'id' });
    if (error) return NextResponse.json({ error: 'Could not save the stream settings. Check that the broadcast settings migration has been applied.' }, { status: 500 });
    return NextResponse.json({ ok: true, streamUrl, isLive }, noStore);
  } catch {
    return NextResponse.json({ error: 'Unable to save the broadcast settings.' }, { status: 500 });
  }
}
