import Link from 'next/link';
import {ArrowLeft,Megaphone} from 'lucide-react';
import {createClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
export default async function AnnouncementsPage(){
 let rows:any[]=[];try{const db=await createClient();const {data}=await db.from('announcements').select('id,title,body,image_url,published_at').eq('is_published',true).order('published_at',{ascending:false}).limit(50);rows=data||[]}catch{}
 return <main className="br-inner-page"><div className="br-page-heading"><Link href="/more" className="br-back-link"><ArrowLeft size={16}/> More</Link><p className="br-eyebrow br-eyebrow-dark">MINISTRY UPDATES</p><h1>News & <em>announcements.</em></h1><p>Verified updates from the ministry team.</p></div>{rows.length?<div className="br-list-stack">{rows.map(row=><article className="br-data-card" key={row.id}>{row.image_url?<img src={row.image_url} alt="" loading="lazy"/>:<span className="br-data-icon"><Megaphone/></span>}<div><small>{row.published_at?new Date(row.published_at).toLocaleDateString('en-GH',{dateStyle:'long',timeZone:'Africa/Accra'}):'MINISTRY UPDATE'}</small><h2>{row.title}</h2><p>{row.body}</p></div></article>)}</div>:<section className="br-note-card"><Megaphone size={24}/><h2>No announcements published</h2><p>New verified updates will appear here when shared by the ministry.</p></section>}</main>
}
