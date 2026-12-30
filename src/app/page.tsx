import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { ArrowRight, CalendarDays, Clock3, Headphones, HeartHandshake, Mic2, Play, Radio, Users } from 'lucide-react';

type HomeSermonRow = { id: string; title: string; speaker: string | null; series: string | null; image_url: string | null };
type HomeScheduleRow = { id: string; title: string; description: string | null; day_of_week: number; start_time: string; end_time: string; host: string | null };
const heroPhoto = 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=2200&q=88';
const sermonFallbacks = [
  'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85',
];
function formatTime(value: string) {
  return new Date('1970-01-01T' + value + 'Z').toLocaleTimeString('en-GH', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
}
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let sermons: HomeSermonRow[] = [];
  let schedule: HomeScheduleRow[] = [];
  let broadcastLive = false;
  try {
    const db = await createClient();
    const [sermonResult, scheduleResult, broadcastResult] = await Promise.all([
      db.from('sermons').select('id,title,description,speaker,series,image_url,published_at').eq('is_published', true).order('published_at', { ascending: false }).limit(3),
      db.from('programme_schedule').select('id,title,description,day_of_week,start_time,end_time,host').eq('is_published', true).order('start_time'),
      db.from('broadcast_settings').select('is_live,stream_url').eq('id', true).maybeSingle(),
    ]);
    sermons = (sermonResult.data || []) as HomeSermonRow[];
    schedule = (scheduleResult.data || []) as HomeScheduleRow[];
    broadcastLive = Boolean(broadcastResult.data?.is_live && broadcastResult.data?.stream_url);
  } catch {
    // Public home remains usable if optional content is temporarily unavailable.
  }

  const dayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Africa/Accra' }).format(new Date());
  const dayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const today = dayMap[dayLabel] ?? 0;
  const todayRows = schedule.filter((row) => Number(row.day_of_week) === today);
  const ghTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Accra' }).format(new Date());
  const current = todayRows.find((row) => String(row.start_time).slice(0, 5) <= ghTime && String(row.end_time).slice(0, 5) > ghTime);

  return (
    <main className="home-redesign">
      <section className="editorial-hero">
        <div className="editorial-hero-image" style={{ backgroundImage: 'linear-gradient(90deg,rgba(5,5,5,.9) 0%,rgba(5,5,5,.68) 48%,rgba(5,5,5,.28) 100%),linear-gradient(0deg,rgba(5,5,5,.58),transparent 55%),url("' + heroPhoto + '")' }} />
        <div className="editorial-hero-inner">
          <div className="editorial-hero-copy">
            <p className="editorial-eyebrow"><span /> THE BRIDE ONLINE RADIO <span className="eyebrow-separator">/</span> GHANA</p>
            <h1>A moment in<br /><em>His Presence.</em></h1>
            <p className="editorial-hero-lede">Worship that draws you closer. Teaching that stays with you. A place to pause and listen.</p>
            <div className="editorial-hero-actions">
              <Link href="/listen" className="editorial-button editorial-button-primary"><Play size={16} fill="currentColor" /> Listen to the radio <ArrowRight size={16} /></Link>
              <Link href="/sermons" className="editorial-text-link">Explore messages <ArrowRight size={15} /></Link>
            </div>
          </div>
          <aside className="editorial-onair-panel">
            <div className="onair-topline"><span className={broadcastLive ? 'onair-dot is-live' : 'onair-dot'} /> {broadcastLive ? 'ON AIR' : 'RADIO STATUS'}</div>
            <p className="onair-title">In His Presence</p>
            <p className="onair-subtitle">{broadcastLive ? 'The station is marked live.' : 'The station is currently off air.'}</p>
            <div className="onair-divider" />
            <span className="onair-label">TODAY · GHANA TIME</span>
            {current ? <><strong className="onair-programme">{current.title}</strong><small>{formatTime(current.start_time)} – {formatTime(current.end_time)}{current.host ? ' · ' + current.host : ''}</small></> : <><strong className="onair-programme">A space to listen.</strong><small>See the published timetable for programme details.</small></>}
            <Link href="/listen" className="onair-link">Open radio player <ArrowRight size={15} /></Link>
          </aside>
        </div>
        <div className="editorial-hero-caption"><span>WORSHIP · TEACHING · ENCOURAGEMENT</span><span>IN HIS PRESENCE</span></div>
      </section>

      <section className="editorial-shortcuts" aria-label="Explore The Bride">
        <Link href="/sermons"><span>01</span><Mic2 size={18} /><strong>Messages</strong><ArrowRight size={15} /></Link>
        <Link href="/schedule"><span>02</span><Clock3 size={18} /><strong>Schedule</strong><ArrowRight size={15} /></Link>
        <Link href="/prayer"><span>03</span><HeartHandshake size={18} /><strong>Prayer</strong><ArrowRight size={15} /></Link>
        <Link href="/events"><span>04</span><CalendarDays size={18} /><strong>Gatherings</strong><ArrowRight size={15} /></Link>
      </section>

      <section className="editorial-section editorial-messages">
        <div className="editorial-section-heading">
          <div><span className="editorial-section-kicker">LISTEN & GROW</span><h2>Messages worth<br /><em>returning to.</em></h2></div>
          <Link href="/sermons" className="editorial-section-link">Browse the library <ArrowRight size={15} /></Link>
        </div>
        {sermons.length ? (
          <div className="editorial-sermon-grid">
            {sermons.map((sermon, index) => (
              <Link href="/sermons" className="editorial-sermon" key={sermon.id}>
                <div className="editorial-sermon-image"><Image src={sermon.image_url || sermonFallbacks[index % sermonFallbacks.length]} alt="" width={1000} height={680} unoptimized loading="lazy" /><span><Play size={16} fill="currentColor" /></span></div>
                <div className="editorial-sermon-meta"><span>{sermon.series || 'MESSAGE'}</span><span>0{index + 1}</span></div>
                <h3>{sermon.title}</h3><p>{sermon.speaker || 'The Bride Online Radio'}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="editorial-empty"><Mic2 size={20} /><div><strong>The message library is being prepared.</strong><p>Published teaching will appear here when it is added by the ministry team.</p></div><Link href="/sermons" aria-label="Open message library"><ArrowRight size={17} /></Link></div>
        )}
      </section>

      <section className="editorial-schedule-band">
        <div className="editorial-schedule-copy"><span className="editorial-section-kicker">MAKE ROOM TO LISTEN</span><h2>Find your time<br /><em>in the broadcast.</em></h2><p>Browse the published programme timetable and find the next time to tune in.</p><Link href="/schedule" className="editorial-text-link">View full schedule <ArrowRight size={15} /></Link></div>
        <div className="editorial-schedule-list">
          <div className="editorial-schedule-heading"><span>TODAY’S PROGRAMMES</span><span>GHANA · GMT</span></div>
          {todayRows.length ? todayRows.slice(0, 4).map((item) => <article className={current?.id === item.id ? 'editorial-schedule-row is-current' : 'editorial-schedule-row'} key={item.id}><time>{formatTime(item.start_time)}</time><span className="schedule-rule" /><div><strong>{item.title}</strong><small>{item.host || item.description || 'The Bride Online Radio'}</small></div>{current?.id === item.id && <span className="schedule-now">NOW</span>}</article>) : <div className="editorial-schedule-empty"><Clock3 size={19} /><p>No programmes have been published for today.</p></div>}
        </div>
      </section>

      <section className="editorial-connect">
        <div><span className="editorial-section-kicker">STAY CONNECTED</span><h2>There is more<br /><em>to discover.</em></h2></div>
        <div className="editorial-connect-links">
          <Link href="/community"><Users size={18} /><span><strong>Community</strong><small>Share encouragement and testimonies.</small></span><ArrowRight size={16} /></Link>
          <Link href="/announcements"><Radio size={18} /><span><strong>Ministry updates</strong><small>Read verified announcements.</small></span><ArrowRight size={16} /></Link>
          <Link href="/about"><HeartHandshake size={18} /><span><strong>About the ministry</strong><small>Learn about The Bride of Christ.</small></span><ArrowRight size={16} /></Link>
        </div>
      </section>

      <footer className="editorial-footer"><Link href="/" className="editorial-footer-brand">THE BRIDE <span>ONLINE RADIO</span></Link><span>IN HIS PRESENCE · GHANA</span><Link href="/more">Explore all destinations <ArrowRight size={14} /></Link></footer>
    </main>
  );
}
