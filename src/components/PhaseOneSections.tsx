import {
  BookOpen, CalendarDays, Clock3, Headphones, HeartHandshake, Mail,
  Mic2, Music2, Radio, ShieldCheck, Sparkles, Users, Wallet,
} from 'lucide-react';

export type MainSection =
  | 'Home' | 'In His Presence' | 'The Bible' | 'Sermons'
  | 'Schedule' | 'Founder' | 'Community' | 'Events' | 'Giving' | 'Contact';

type Props = { section: MainSection; onNavigate: (section: MainSection) => void };
const sectionClass = (section: MainSection) => `phase-page phase-${section === 'In His Presence' ? 'radio' : section === 'The Bible' ? 'bible' : section.toLowerCase().replaceAll(' ', '-')}`;

const EmptyState = ({ icon: Icon, title, body }: {
  icon: typeof Radio; title: string; body: string;
}) => (
  <div className="phase-empty" role="status">
    <span className="phase-empty-icon"><Icon size={22}/></span>
    <h3>{title}</h3>
    <p>{body}</p>
  </div>
);

const PageIntro = ({ eyebrow, title, accent, body }: {
  eyebrow: string; title: string; accent: string; body: string;
}) => (
  <div className="phase-intro">
    <span className="brx-eyebrow">{eyebrow}</span>
    <h1>{title} <em>{accent}</em></h1>
    <p>{body}</p>
  </div>
);

export default function PhaseOneSections({ section, onNavigate }: Props) {
  if (section === 'Sermons') return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="THE WORD · TEACHING · GROWTH" title="Messages that" accent="stay with you." body="A place for the church's published sermons and teachings."/>
      <div className="phase-filter-row"><label className="phase-search"><span>⌕</span><input aria-label="Search sermons" placeholder="Search published sermons" /></label><span className="phase-filter-note">SERMON ARCHIVE</span></div>
      <EmptyState icon={Headphones} title="The sermon library is waiting for its first upload" body="Published sermons will appear here with speaker, series, date, listening progress and download options. No recordings have been added to this library yet."/>
    </div>
  );

  if (section === 'Schedule') return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="GATHER · LISTEN · CONNECT" title="A rhythm for" accent="every day." body="The broadcast timetable, displayed in Ghana time (GMT / UTC) with local-time conversion for listeners abroad."/>
      <div className="phase-info-grid"><article className="phase-info-card"><Clock3/><span>REFERENCE TIME</span><b>Ghana · GMT (UTC+0)</b><p>Programme times will be published in this reference zone.</p></article><article className="phase-info-card"><CalendarDays/><span>WEEKLY BROADCAST</span><b>Programme timetable</b><p>Only confirmed programme information will be shown.</p></article></div>
      <EmptyState icon={CalendarDays} title="No programmes have been published yet" body="The weekly timetable will appear here after the church confirms its programme names, days and broadcast times."/>
    </div>
  );

  if (section === 'Founder') return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="THE MINISTRY · THE VISION" title="Our founding" accent="leadership." body="An introduction to the founder of The Bride of Christ church."/>
      <section className="phase-founder-card"><div className="phase-founder-mark"><Sparkles size={30}/></div><div><span className="brx-eyebrow">FOUNDER · THE BRIDE OF CHRIST</span><h2>Apostle Kwadwo Kwarteng</h2><p className="phase-placeholder">Founder profile</p><p>Apostle Kwadwo Kwarteng is identified as the founder of The Bride of Christ church. An approved biography, ministry history and official portrait will be added when supplied by the church.</p><span className="phase-source-note">No unverified biographical details have been added.</span></div></section>
    </div>
  );

  if (section === 'Community') return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="PRAYER · ENCOURAGEMENT · FELLOWSHIP" title="We can stand" accent="together." body="A thoughtful space for prayer requests and testimonies from the church community."/>
      <div className="phase-info-grid"><article className="phase-info-card"><HeartHandshake/><span>PRAYER</span><b>Prayer requests</b><p>Requests will be handled with care and reviewed by an authorised moderator before publication.</p></article><article className="phase-info-card"><Users/><span>TESTIMONIES</span><b>Stories of gratitude</b><p>Testimonies will only be displayed after moderation and the contributor's consent.</p></article></div>
      <div className="phase-notice"><ShieldCheck size={19}/><p>Privacy matters. Public sharing, optional anonymity and moderation controls will be connected to the secure community service in a later phase.</p></div>
    </div>
  );

  if (section === 'Events') return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="CHURCH LIFE · FELLOWSHIP" title="Gather in" accent="His name." body="Church events, special services and ministry gatherings."/>
      <EmptyState icon={CalendarDays} title="No upcoming events have been published" body="Confirmed event details, dates, venues and registration information will be listed here when provided by the church."/>
    </div>
  );

  if (section === 'Giving') return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="GENEROSITY · SERVICE · STEWARDSHIP" title="Give with a" accent="cheerful heart." body="A secure place for the church's officially approved giving options."/>
      <div className="phase-giving-card"><Wallet size={26}/><h2>Official giving details</h2><p>Giving instructions and payment destinations will only be published after the church supplies and verifies the official details. No payment links or account numbers are assumed.</p><span className="phase-source-note">Payment details have not yet been supplied.</span></div>
    </div>
  );

  if (section === 'Contact') return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="WE WOULD LOVE TO HEAR FROM YOU" title="Stay in" accent="touch." body="Official church contact information and social channels."/>
      <div className="phase-info-grid"><article className="phase-info-card"><Mail/><span>GENERAL ENQUIRIES</span><b>Church contact</b><p>Official email and telephone details will be listed here once confirmed.</p></article><article className="phase-info-card"><Users/><span>FOLLOW THE MINISTRY</span><b>Social channels</b><p>Verified church social media links will appear here after they are supplied.</p></article></div>
      <p className="phase-source-note">No contact information or social account has been invented.</p>
    </div>
  );

  return (
    <div className={sectionClass(section)}>
      <PageIntro eyebrow="THE BRIDE ONLINE RADIO" title="A home for" accent="faith and worship." body="Listen, read, reflect and stay connected with The Bride of Christ church."/>
      <div className="phase-home-grid">
        <button className="phase-feature-card phase-feature-radio" onClick={() => onNavigate('In His Presence')}><span><Radio size={19}/> LISTEN LIVE</span><h2>In His<br/><em>Presence.</em></h2><p>Enter the listening room for worship and ministry.</p><b>Open radio ↗</b></button>
        <button className="phase-feature-card phase-feature-bible" onClick={() => onNavigate('The Bible')}><span><BookOpen size={19}/> SCRIPTURE</span><h2>Rooted in<br/><em>the Word.</em></h2><p>Read and explore the Bible at your own pace.</p><b>Open the Bible ↗</b></button>
      </div>
      <div className="phase-quick-links">
        <button onClick={() => onNavigate('Sermons')}><Mic2/> Sermons</button>
        <button onClick={() => onNavigate('Schedule')}><CalendarDays/> Schedule</button>
        <button onClick={() => onNavigate('Community')}><HeartHandshake/> Community</button>
        <button onClick={() => onNavigate('Events')}><Music2/> Events</button>
      </div>
    </div>
  );
}
