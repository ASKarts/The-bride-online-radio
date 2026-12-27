import Link from 'next/link';
import { ArrowRight, BookOpen, CalendarDays, Headphones, HeartHandshake, Radio, Users } from 'lucide-react';

const photos = {
  hero: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=2200&q=85',
  bible: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=82',
  teaching: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=82',
  prayer: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=82',
};

export default function HomePage() {
  return (
    <main className="br-home br-home-revised">
      <section
        className="br-real-hero"
        style={{ backgroundImage: `linear-gradient(90deg,rgba(12,18,17,.82) 0%,rgba(12,18,17,.48) 52%,rgba(12,18,17,.12) 100%),url("${photos.hero}")` }}
      >
        <div className="br-real-hero-copy">
          <p className="br-real-kicker">THE BRIDE ONLINE RADIO</p>
          <h1>Worship. The Word.<br /><em>Every day.</em></h1>
          <p>A Christian radio and digital ministry sharing worship, biblical teaching and encouragement.</p>
          <div className="br-real-actions">
            <Link href="/listen" className="br-real-primary"><Headphones size={17} /> Listen to the radio <ArrowRight size={15} /></Link>
            <Link href="/about" className="br-real-secondary">About the ministry</Link>
          </div>
        </div>
        <div className="br-real-caption"><span>IN HIS PRESENCE</span><span>ONLINE RADIO · GHANA</span></div>
      </section>

      <section className="br-real-intro">
        <div>
          <p className="br-real-overline">WELCOME</p>
          <h2>A ministry for your<br /><em>everyday walk.</em></h2>
        </div>
        <p>Listen to the station, spend time in Scripture, revisit messages and keep up with ministry activities. Everything has its own place, so you can go straight to what you came for.</p>
      </section>

      <section className="br-real-radio">
        <div className="br-real-radio-photo" style={{ backgroundImage: `linear-gradient(0deg,rgba(8,13,13,.72),rgba(8,13,13,.05)),url("${photos.hero}")` }}>
          <span>ONLINE RADIO</span>
          <div><small>OUR STREAMING SERVICE</small><h2>In His<br /><em>Presence.</em></h2></div>
        </div>
        <div className="br-real-radio-copy">
          <p className="br-real-overline">LISTEN LIVE</p>
          <h3>Take the ministry with you.</h3>
          <p>Join the radio stream from your phone, tablet or computer. Keep listening while you move through your day.</p>
          <Link href="/listen" className="br-real-link">Open the radio player <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="br-real-explore">
        <div className="br-real-section-heading">
          <div><p className="br-real-overline">EXPLORE</p><h2>Make time for what matters.</h2></div>
          <p>Choose a section to continue.</p>
        </div>
        <div className="br-real-tiles">
          <Link href="/bible" className="br-real-tile">
            <div className="br-real-tile-image" style={{ backgroundImage: `url("${photos.bible}")` }} />
            <div className="br-real-tile-body"><BookOpen size={19} /><div><h3>The Bible</h3><p>Read and study Scripture.</p></div><ArrowRight size={17} /></div>
          </Link>
          <Link href="/sermons" className="br-real-tile">
            <div className="br-real-tile-image" style={{ backgroundImage: `url("${photos.teaching}")` }} />
            <div className="br-real-tile-body"><Radio size={19} /><div><h3>Sermons & teaching</h3><p>Return to recorded messages.</p></div><ArrowRight size={17} /></div>
          </Link>
          <Link href="/prayer" className="br-real-tile">
            <div className="br-real-tile-image" style={{ backgroundImage: `url("${photos.prayer}")` }} />
            <div className="br-real-tile-body"><HeartHandshake size={19} /><div><h3>Prayer</h3><p>Share a prayer request.</p></div><ArrowRight size={17} /></div>
          </Link>
        </div>
      </section>

      <section className="br-real-ministry">
        <div><p className="br-real-overline">STAY CONNECTED</p><h2>Keep up with<br /><em>ministry life.</em></h2></div>
        <div className="br-real-ministry-links">
          <Link href="/schedule"><CalendarDays size={19} /><span><strong>Programme schedule</strong><small>See the ministry timetable</small></span><ArrowRight size={16} /></Link>
          <Link href="/events"><Users size={19} /><span><strong>Events & gatherings</strong><small>Find upcoming ministry events</small></span><ArrowRight size={16} /></Link>
          <Link href="/announcements"><Radio size={19} /><span><strong>Announcements</strong><small>Read the latest ministry updates</small></span><ArrowRight size={16} /></Link>
        </div>
      </section>

      <footer className="br-real-footer">
        <strong>THE BRIDE ONLINE RADIO</strong>
        <span>In His Presence</span>
      </footer>
    </main>
  );
}
