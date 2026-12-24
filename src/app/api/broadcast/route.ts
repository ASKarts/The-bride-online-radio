import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('broadcast_settings').select('display_name,stream_url,is_live').eq('id', true).maybeSingle();
    if (error) return NextResponse.json({ streamUrl: '', displayName: 'In His Presence', isLive: false });
    return NextResponse.json({ streamUrl: data?.stream_url || '', displayName: data?.display_name || 'In His Presence', isLive: data?.is_live || false }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ streamUrl: '', displayName: 'In His Presence', isLive: false });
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
    if (streamUrl) {
      let parsed: URL;
      try { parsed = ne¶»§q«^