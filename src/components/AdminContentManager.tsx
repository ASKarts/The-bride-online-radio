'use client';
import {useCallback,useEffect,useState,type FormEvent} from 'react';
import Link from 'next/link';
import {Check,Plus,RefreshCw,Trash2} from 'lucide-react';

type Kind='sermons'|'schedule'|'events'|'announcements'|'prayer_requests'|'community_posts';
type Field={name:string;label:string;type?:string;required?:boolean;wide?:boolean};
const kinds:{id:Kind;label:string;fields:Field[]}[]=[
{id:'sermons',label:'Sermons',fields:[{name:'title',label:'Message title',required:true},{name:'speaker',label:'Speaker'},{name:'series',label:'Series'},{name:'scripture_reference',label:'Scripture reference'},{name:'audio_url',label:'Audio URL',type:'url',wide:true},{name:'image_url',label:'Cover image URL',type:'url',wide:true},{name:'duration_seconds',label:'Duration (seconds)',type:'number'},{name:'description',label:'Description',type:'textarea',wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'schedule',label:'Programme schedule',fields:[{name:'title',label:'Programme title',required:true},{name:'host',label:'Host'},{name:'day_of_week',label:'Day (0 Sunday – 6 Saturday)',type:'number',required:true},{name:'start_time',label:'Start time',type:'time',required:true},{name:'end_time',label:'End time',type:'time',required:true},{name:'description',label:'Description',type:'textarea',wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'events',label:'Events',fields:[{name:'title',label:'Event title',required:true},{name:'starts_at',label:'Start date and time',type:'datetime-local',required:true},{name:'ends_at',label:'End date and time',type:'datetime-local'},{name:'location',label:'Location'},{name:'image_url',label:'Image URL',type:'url',wide:true},{name:'registration_url',label:'Registration URL',type:'url',wide:true},{name:'description',label:'Description',type:'textarea',wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'announcements',label:'Announcements',fields:[{name:'title',label:'Title',required:true},{name:'image_url',label:'Image URL',type:'url',wide:true},{name:'body',label:'Announcement',type:'textarea',required:true,wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'prayer_requests',label:'Prayer queue',fields:[]},
{id:'community_posts',label:'Community moderation',fields:[]}
];

export default function AdminContentManager(){
 const [kind,setKind]=useState<Kind>('sermons');
 const [items,setItems]=useState<any[]>([]);
 const [form,setForm]=useState<Record<string,any>>({is_published:false,timezone:'Africa/Accra'});
 const [status,setStatus]=useState('');
 const [busy,setBusy]=useState(false);
 const active=kinds.find(k=>k.id===kind)!;
 const load=useCallback(async()=>{
  setBusy(true);setStatus('');
  try{const r=await fetch('/api/admin/content?kind='+kind,{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not load records.');setItems(d.items||[])}
  catch(e){setStatus(e instanceof Error?e.message:'Could not load records.')}
  finally{setBusy(false)}
 },[kind]);
 useEffect(()=>{void load()},[load]);
 async function save(e:FormEvent){
  e.preventDefault();setBusy(true);setStatus('');const values={...form};
  if(kind==='events'){if(values.starts_at)values.starts_at=new Date(values.starts_at).toISOString();if(values.ends_at)values.ends_at=new Date(values.ends_at).toISOString();else delete values.ends_at}
  try{const r=await fetch('/api/admin/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,values})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not save.');setForm({is_published:false,timezone:'Africa/Accra'});setStatus('Saved successfully.');await load()}
  catch(e){setStatus(e instanceof Error?e.message:'Could not save.')}
  finally{setBusy(false)}
 }
 async function update(id:string,body:Record<string,unknown>){
  setBusy(true);
  try{const r=await fetch('/api/admin/content',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,...body})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not update.');setStatus('Updated successfully.');await load()}
  catch(e){setStatus(e instanceof Error?e.message:'Could not update.')}
  finally{setBusy(false)}
 }
 async function remove(id:string){
  if(!window.confirm('Delete this record permanently?'))return;setBusy(true);
  try{const r=await fetch('/api/admin/content',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not delete.');setStatus('Record deleted.');await load()}
  catch(e){setStatus(e instanceof Error?e.message:'Could not delete.')}
  finally{setBusy(false)}
 }
 return <section className="admin-content-manager">
  <header className="admin-content-heading"><div><span className="admin-eyebrow">CONTENT STUDIO</span><h1>Content management</h1><p>Create, update and moderate ministry content. Publication is controlled by your team.</p></div><button type="button" className="admin-secondary-button" onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> Refresh</button></header>
  <div className="admin-content-tabs" role="tablist" aria-label="Content type">{kinds.map(k=><button type="button" role="tab" aria-selected={kind===k.id} key={k.id} className={kind===k.id?'active':''} onClick={()=>{setKind(k.id);setForm({is_published:false,timezone:'Africa/Accra'});setStatus('')}}>{k.label}</button>)}</div>
  {active.fields.length>0?<form className="admin-content-form" onSubmit={save}><div className="admin-form-heading"><div><span className="admin-eyebrow">NEW ENTRY</span><h2>Add {active.label.toLowerCase()}</h2></div><span className="admin-draft-note">Draft until published</span></div><div className="admin-content-fields">{active.fields.map(f=><label key={f.name} className={f.wide?'wide':''}>{f.type==='checkbox'?<span className="admin-checkbox-field"><input type="checkbox" checked={Boolean(form[f.name])} onChange={e=>setForm(v=>({...v,[f.name]:e.target.checked}))}/>{f.label}</span>:<>{f.label}{f.type==='textarea'?<textarea required={f.required} rows={4} value={form[f.name]||''} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))}/>:<input type={f.type||'text'} required={f.required} value={form[f.name]??''} onChange={e=>setForm(v=>({...v,[f.name]:f.type==='number'?(e.target.value===''?'':Number(e.target.value)):e.target.value}))}/>}</>}</label>)}</div><button type="submit" className="admin-primary-button" disabled={busy}><Plus size={15}/> Save record</button></form>:<div className="admin-queue-note"><strong>Private moderation queue</strong><p>{kind==='prayer_requests'?'Prayer requests are restricted to administrators and the prayer team. Handle all submissions confidentially.':'Review community submissions before publication. Only authorised moderators and administrators can approve or reject posts.'}</p></div>}
  {status&&<p className="admin-content-status" role="status" aria-live="polite">{status}</p>}
  <div className="admin-content-list"><div className="admin-list-heading"><div><span className="admin-eyebrow">DATABASE RECORDS</span><h2>{active.label}</h2></div><span className="admin-record-count">{items.length} records</span></div>{busy&&items.length===0?<p className="admin-empty-state">Loading records…</p>:items.length===0?<p className="admin-empty-state">No records found in this section.</p>:items.map(item=><article key={item.id}><div className="admin-record-copy"><small className={item.is_published||item.status==='approved'?'is-published':''}>{item.status|| (item.is_published?'PUBLISHED':'DRAFT')}</small><h3>{item.title||item.requester_name|| (item.is_anonymous?'Anonymous request':'Submission')}</h3><p>{item.description||item.request_text||item.body||item.location||''}</p><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div><div className="admin-content-actions">{kind==='prayer_requests'?<><button type="button" onClick={()=>void update(item.id,{status:'praying'})}>Praying</button><button type="button" onClick={()=>void update(item.id,{status:'answered'})}>Answered</button><button type="button" onClick={()=>void update(item.id,{status:'archived'})}>Archive</button></>:kind==='community_posts'?<><button type="button" onClick={()=>void update(item.id,{status:'approved'})}><Check size={14}/> Approve</button><button type="button" onClick={()=>void update(item.id,{status:'rejected'})}>Reject</button></>:<><button type="button" onClick={()=>void update(item.id,{values:{is_published:!item.is_published}})}>{item.is_published?'Unpublish':'Publish'}</button><button type="button" onClick={()=>void remove(item.id)} aria-label="Delete record"><Trash2 size={14}/></button></>}</div></article>)}</div>
 </section>
}
