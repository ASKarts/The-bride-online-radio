'use client';
import {useCallback,useEffect,useState,useRef,type FormEvent} from 'react';
import {Check,Plus,RefreshCw,Trash2,UploadCloud,FileAudio,Image as ImageIcon,Search,X,ChevronUp,ChevronDown} from 'lucide-react';
import {createClient} from '@/lib/supabase/client';

export type Kind='sermons'|'schedule'|'events'|'announcements'|'prayer_requests'|'community_posts';
type Field={name:string;label:string;type?:string;required?:boolean;wide?:boolean};
type ContentRecord=Record<string,unknown>&{id:string;title?:string|null;description?:string|null;body?:string|null;request_text?:string|null;requester_name?:string|null;is_anonymous?:boolean;status?:string|null;is_published?:boolean;created_at?:string|null;location?:string|null};
const kinds:{id:Kind;label:string;fields:Field[]}[]=[
{id:'sermons',label:'Sermons',fields:[{name:'title',label:'Message title',required:true},{name:'speaker',label:'Speaker'},{name:'series',label:'Series'},{name:'audio_url',label:'Sermon audio file',type:'file-audio',wide:true},{name:'image_url',label:'Sermon cover image',type:'file-image',wide:true},{name:'duration_seconds',label:'Duration (seconds)',type:'number'},{name:'description',label:'Description',type:'textarea',wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'schedule',label:'Programme schedule',fields:[{name:'title',label:'Programme title',required:true},{name:'host',label:'Host'},{name:'day_of_week',label:'Day (0 Sunday – 6 Saturday)',type:'number',required:true},{name:'start_time',label:'Start time',type:'time',required:true},{name:'end_time',label:'End time',type:'time',required:true},{name:'description',label:'Description',type:'textarea',wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'events',label:'Events',fields:[{name:'title',label:'Event title',required:true},{name:'starts_at',label:'Start date and time',type:'datetime-local',required:true},{name:'ends_at',label:'End date and time',type:'datetime-local'},{name:'location',label:'Location'},{name:'image_url',label:'Event image',type:'file-image',wide:true},{name:'registration_url',label:'Registration URL',type:'url',wide:true},{name:'description',label:'Description',type:'textarea',wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'announcements',label:'Announcements',fields:[{name:'title',label:'Title',required:true},{name:'image_url',label:'Announcement image',type:'file-image',wide:true},{name:'body',label:'Announcement',type:'textarea',required:true,wide:true},{name:'is_published',label:'Publish immediately',type:'checkbox'}]},
{id:'prayer_requests',label:'Prayer queue',fields:[]},
{id:'community_posts',label:'Community moderation',fields:[]}
];

export default function AdminContentManager({initialKind='sermons'}:{initialKind?:Kind}){
 const [kind,setKind]=useState<Kind>(initialKind);
 const [items,setItems]=useState<ContentRecord[]>([]);
 const [form,setForm]=useState<Record<string,unknown>>({is_published:false,timezone:'Africa/Accra'});
 const [status,setStatus]=useState('');
 const [busy,setBusy]=useState(false);
 const [uploading,setUploading]=useState<string|null>(null);
 const [searchOpen,setSearchOpen]=useState(false);
 const [search,setSearch]=useState('');
 const [holdingId,setHoldingId]=useState<string|null>(null);
 const [removingId,setRemovingId]=useState<string|null>(null);
 const [swipedId,setSwipedId]=useState<string|null>(null);
 const [draggingId,setDraggingId]=useState<string|null>(null);
 const [pendingDelete,setPendingDelete]=useState<{id:string;item:ContentRecord;index:number}|null>(null);
 const [restoredId,setRestoredId]=useState<string|null>(null);
 const [toasts,setToasts]=useState<string[]>([]);
 const swipeStart=useRef<{id:string;x:number;y:number}|null>(null);
 const holdTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const deleteTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const restoreTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const lastPointer=useRef<{x:number;y:number;t:number}|null>(null);
 const visibleItems=items.filter(item=>[item.title,item.description,item.body,item.request_text,item.requester_name].filter(Boolean).join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 const active=kinds.find(k=>k.id===kind)!;
 const fieldValue=(name:string):string|number=>{const value=form[name];return typeof value==='string'||typeof value==='number'?value:''};
 const load=useCallback(async()=>{
  setBusy(true);setStatus('');
  try{const r=await fetch('/api/admin/content?kind='+kind,{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not load records.');setItems(d.items||[])}
  catch(e){setStatus(e instanceof Error?e.message:'Could not load records.')}
  finally{setBusy(false)}
 },[kind]);
 useEffect(()=>{void load()},[load]);
 useEffect(()=>()=>{if(holdTimer.current)clearTimeout(holdTimer.current);if(deleteTimer.current)clearTimeout(deleteTimer.current);if(restoreTimer.current)clearTimeout(restoreTimer.current)},[]);
 useEffect(()=>{if(!status)return;setToasts(current=>[...current.slice(-2),status]);const timer=window.setTimeout(()=>setToasts(current=>current.slice(1)),4200);return()=>window.clearTimeout(timer)},[status]);
 async function uploadMedia(fieldName:string,file?:File){
  if(!file)return;
  setStatus('');
  const isAudio=fieldName==='audio_url';
  const maxSize=isAudio?200*1024*1024:12*1024*1024;
  const valid=isAudio?(file.type.startsWith('audio/')||/\.(mp3|m4a|aac|wav|ogg|opus|flac|mp4)$/i.test(file.name)):(file.type.startsWith('image/'));
  if(!valid){setStatus(isAudio?'Choose an audio file (MP3, M4A, AAC, WAV, OGG or FLAC).':'Choose an image file.');return;}
  if(file.size>maxSize){setStatus(isAudio?'Audio files must be 200 MB or smaller.':'Images must be 12 MB or smaller.');return;}
  setUploading(fieldName);
  try{
   const supabase=createClient();
   const {data:{user},error:userError}=await supabase.auth.getUser();
   if(userError)throw userError;
   if(!user)throw new Error('Sign in again before uploading.');
   const bucket=isAudio?'sermon-audio':'ministry-media';
   const safeName=file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g,'-').slice(-100)||'media-file';
   const path=`${user.id}/${Date.now()}-${safeName}`;
   const {error}=await supabase.storage.from(bucket).upload(path,file,{contentType:file.type|| (isAudio?'audio/mpeg':'image/jpeg'),cacheControl:'3600',upsert:false});
   if(error)throw error;
   const {data:{publicUrl}}=supabase.storage.from(bucket).getPublicUrl(path);
   setForm(v=>({...v,[fieldName]:publicUrl}));
   setStatus(`${file.name} uploaded and attached.`);
  }catch(e){setStatus(e instanceof Error?e.message:'The file could not be uploaded.');}
  finally{setUploading(null);}
 }
 async function save(e:FormEvent){
  e.preventDefault();setBusy(true);setStatus('');const values={...form};
  if(kind==='events'){if(typeof values.starts_at==='string'&&values.starts_at)values.starts_at=new Date(values.starts_at).toISOString();if(typeof values.ends_at==='string'&&values.ends_at)values.ends_at=new Date(values.ends_at).toISOString();else delete values.ends_at}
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
 function remove(id:string){
  if(pendingDelete)return;
  const index=items.findIndex(item=>item.id===id);
  if(index<0)return;
  const item=items[index];
  setPendingDelete({id,item,index});
  setRemovingId(id);
  deleteTimer.current=window.setTimeout(()=>{
   setItems(current=>current.filter(record=>record.id!==id));
   setRemovingId(null);
   setStatus('Record moved out of the list. You have 5 seconds to undo.');
   deleteTimer.current=window.setTimeout(async()=>{
    setBusy(true);
    try{
     const r=await fetch('/api/admin/content',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id})});
     const d=await r.json();
     if(!r.ok)throw new Error(d.error||'Could not delete.');
     setPendingDelete(null);
     setStatus('Record deleted.');
    }catch(e){
     setItems(current=>{const next=[...current];next.splice(Math.min(index,next.length),0,item);return next});
     setRestoredId(id);if(restoreTimer.current)clearTimeout(restoreTimer.current);restoreTimer.current=window.setTimeout(()=>setRestoredId(null),480);
     setPendingDelete(null);
     setStatus(e instanceof Error?e.message:'Could not delete. The record was restored.');
    }finally{setBusy(false);setRemovingId(null);setSwipedId(null);deleteTimer.current=null}
   },5000);
  },180);
 }
 function undoDelete(){
  if(!pendingDelete)return;
  if(deleteTimer.current)clearTimeout(deleteTimer.current);
  const pending=pendingDelete;
  setItems(current=>{
   if(current.some(record=>record.id===pending.id))return current;
   const next=[...current];next.splice(Math.min(pending.index,next.length),0,pending.item);return next;
  });
  setRestoredId(pending.id);if(restoreTimer.current)clearTimeout(restoreTimer.current);restoreTimer.current=window.setTimeout(()=>setRestoredId(null),480);
  setPendingDelete(null);
  setRemovingId(null);
  setStatus('Deletion undone.');
 }
 function reorderRecords(sourceId:string,targetId:string){
  if(!sourceId||sourceId===targetId)return;
  const before=new Map<string,DOMRect>();
  document.querySelectorAll<HTMLElement>('[data-admin-record]').forEach(node=>{
   const id=node.dataset.adminRecord;if(id)before.set(id,node.getBoundingClientRect());
  });
  setItems(current=>{
   const next=[...current];
   const from=next.findIndex(record=>record.id===sourceId);
   const to=next.findIndex(record=>record.id===targetId);
   if(from<0||to<0)return current;
   const [moved]=next.splice(from,1);next.splice(to,0,moved);
   return next;
  });
  window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{
   document.querySelectorAll<HTMLElement>('[data-admin-record]').forEach(node=>{
    const id=node.dataset.adminRecord,first=id?before.get(id):undefined;
    if(!first)return;
    const last=node.getBoundingClientRect(),dx=first.left-last.left,dy=first.top-last.top;
    if(Math.abs(dx)+Math.abs(dy)>1){
     node.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
   });
  }));
  setDraggingId(null);
  setStatus('List reordered for this session. Refresh restores the saved order.');
 }
 function moveRecord(id:string,direction:-1|1){
  const index=items.findIndex(record=>record.id===id),target=items[index+direction];
  if(index<0||!target)return;
  reorderRecords(id,target.id);
 }
 function beginHold(id:string){
  if(holdTimer.current)clearTimeout(holdTimer.current);
  setHoldingId(id);setStatus('Keep holding to permanently delete this record.');
  holdTimer.current=setTimeout(()=>{holdTimer.current=null;setHoldingId(null);void remove(id)},1100);
 }
 function cancelHold(){
  if(holdTimer.current){clearTimeout(holdTimer.current);holdTimer.current=null;setStatus('Deletion cancelled. Hold the button to confirm.');}
  setHoldingId(null);
 }
 function magneticMove(e:React.MouseEvent<HTMLButtonElement>){const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/r.width;const y=(e.clientY-r.top-r.height/2)/r.height;e.currentTarget.style.setProperty('--mag-x',`${x*7}px`);e.currentTarget.style.setProperty('--mag-y',`${y*5}px`);e.currentTarget.style.setProperty('--label-x',`${x*3.2}px`);e.currentTarget.style.setProperty('--label-y',`${y*2.2}px`)}
 function magneticReset(e:React.MouseEvent<HTMLButtonElement>){e.currentTarget.style.setProperty('--mag-x','0px');e.currentTarget.style.setProperty('--mag-y','0px');e.currentTarget.style.setProperty('--label-x','0px');e.currentTarget.style.setProperty('--label-y','0px')}
 function tiltMove(e:React.PointerEvent<HTMLElement>){if(e.pointerType==='touch')return;const now=performance.now();const previous=lastPointer.current;const dt=previous?Math.max(8,now-previous.t):16;const vx=previous?(e.clientX-previous.x)/dt:0;const vy=previous?(e.clientY-previous.y)/dt:0;lastPointer.current={x:e.clientX,y:e.clientY,t:now};e.currentTarget.style.setProperty('--tilt-x',`${Math.max(-7,Math.min(7,-vy*24))}deg`);e.currentTarget.style.setProperty('--tilt-y',`${Math.max(-7,Math.min(7,vx*24))}deg`)}
 function tiltReset(e:React.PointerEvent<HTMLElement>){lastPointer.current=null;e.currentTarget.style.setProperty('--tilt-x','0deg');e.currentTarget.style.setProperty('--tilt-y','0deg')}
 return <section className="admin-content-manager">
  <header className="admin-content-heading"><div><span className="admin-eyebrow">CONTENT STUDIO</span><h1>Content management</h1><p>Create, update and moderate ministry content. Publication is controlled by your team.</p></div><button type="button" className="admin-secondary-button" onClick={()=>void load()} disabled={busy||Boolean(pendingDelete)}><RefreshCw size={15}/> Refresh</button></header>
  <div className="admin-content-tabs" role="tablist" aria-label="Content type">{kinds.map(k=><button type="button" role="tab" aria-selected={kind===k.id} key={k.id} disabled={Boolean(pendingDelete)} className={kind===k.id?'active':''} onClick={()=>{setKind(k.id);setForm({is_published:false,timezone:'Africa/Accra'});setStatus('');setSearch('');setSearchOpen(false)}}>{k.label}</button>)}</div>
  {active.fields.length>0?<form className="admin-content-form" onSubmit={save}><div className="admin-form-heading"><div><span className="admin-eyebrow">NEW ENTRY</span><h2>Add {active.label.toLowerCase()}</h2></div><span className="admin-draft-note">Draft until published</span></div><div className="admin-content-fields">
{active.fields.map(f=><div key={f.name} className={'admin-field'+(f.wide?' wide':'')}>
{f.type==='checkbox'?<label className="admin-checkbox-field"><input type="checkbox" checked={Boolean(form[f.name])} onChange={e=>setForm(v=>({...v,[f.name]:e.target.checked}))}/>{f.label}</label>:<>
<span className="admin-field-label">{f.label}</span>
{f.type==='textarea'?<textarea aria-label={f.label} required={f.required} rows={4} value={fieldValue(f.name)} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))}/>:
f.type==='file-audio'||f.type==='file-image'?<div className="admin-media-picker">
<label className="admin-media-pick">
<input type="file" aria-label={f.label} accept={f.type==='file-audio'?'audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac':'image/*'} onChange={e=>{void uploadMedia(f.name,e.target.files?.[0]);e.currentTarget.value=''}}/>
<span>{f.type==='file-audio'?<FileAudio size={18}/>:<ImageIcon size={18}/>}<span><strong>{uploading===f.name?'Uploading…':form[f.name]?'Choose a different file':'Choose from Gallery or Files'}</strong><small>{f.type==='file-audio'?'MP3, M4A, AAC, WAV, OGG or FLAC · up to 200 MB':'JPG, PNG, WEBP or GIF · up to 12 MB'}</small></span><UploadCloud size={17}/></span>
</label>
{Boolean(form[f.name])&&<span className="admin-media-attached"><Check size={13}/> File attached</span>}
<input className="admin-media-url" type="url" placeholder="Or paste an existing media URL" value={fieldValue(f.name)} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))}/>
</div>:
<input aria-label={f.label} type={f.type||'text'} required={f.required} value={fieldValue(f.name)} onChange={e=>setForm(v=>({...v,[f.name]:f.type==='number'?(e.target.value===''?'':Number(e.target.value)):e.target.value}))}/>}
</>}
</div>)}
</div><button type="submit" className={'admin-primary-button magnetic-button'+(busy?' is-progressing':'')} disabled={busy} onMouseMove={magneticMove} onMouseLeave={magneticReset}><Plus size={15}/> <span className="magnetic-label">{busy?'Saving…':'Save record'}</span></button></form>:<div className="admin-queue-note"><strong>Private moderation queue</strong><p>{kind==='prayer_requests'?'Prayer requests are restricted to administrators and the prayer team. Handle all submissions confidentially.':'Review community submissions before publication. Only authorised moderators and administrators can approve or reject posts.'}</p></div>}
  {pendingDelete&&<div className="admin-undo-toast" role="status" aria-live="polite"><span>Deleting {pendingDelete.item.title||pendingDelete.item.requester_name||'record'}…</span><button type="button" onClick={undoDelete} disabled={busy}>Undo</button></div>}
  {toasts.length>0&&<div className="admin-toast-stack" aria-live="polite" aria-relevant="additions">{toasts.map((message,index)=><div key={index+message} className="admin-toast" style={{'--toast-index':index} as React.CSSProperties}>{/saved|updated|deleted|success|approved/i.test(message)&&<svg className="admin-toast-check" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11"/><path d="m8 14 4 4 8-9"/></svg>}<span>{message}</span></div>)}</div>}
  <div className={busy?'admin-content-list is-refreshing':'admin-content-list'}><div className="admin-list-heading"><div><span className="admin-eyebrow">DATABASE RECORDS</span><h2>{active.label}</h2></div><div className="admin-list-tools"><span className="admin-record-count"><span key={items.length} className="admin-odometer">{items.length}</span> records</span><button type="button" className="admin-search-toggle" aria-label={searchOpen?'Close record search':'Search records'} aria-expanded={searchOpen} onClick={()=>{setSearchOpen(v=>!v);setSearch('')}}>{searchOpen?<X size={16}/>:<Search size={16}/>}</button><input className={searchOpen?'admin-record-search is-open':'admin-record-search'} aria-label="Search records" placeholder="Search this section…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>{busy&&items.length===0?<div className="admin-skeleton-list" aria-label="Loading records"><i/><i/><i/></div>:items.length===0?<p className="admin-empty-state">No records found in this section.</p>:visibleItems.length===0?<p className="admin-empty-state">No records match “{search}”.</p>:visibleItems.map(item=><article key={item.id} data-admin-record={item.id} draggable={!pendingDelete} onDragStart={e=>{setDraggingId(item.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',item.id)}} onDragOver={e=>{if(draggingId){e.preventDefault();e.dataTransfer.dropEffect='move'}}} onDrop={e=>{e.preventDefault();const source=e.dataTransfer.getData('text/plain')||draggingId;if(source)reorderRecords(source,item.id)}} onDragEnd={()=>setDraggingId(null)} className={(removingId===item.id?'is-removing ':'')+(swipedId===item.id?'is-swiped ':'')+(draggingId===item.id?'is-dragging ':'')+(restoredId===item.id?'is-restored':'')} onPointerDown={e=>{if(e.pointerType==='touch')swipeStart.current={id:item.id,x:e.clientX,y:e.clientY}}} onPointerUp={e=>{const start=swipeStart.current;if(start&&start.id===item.id&&start.x-e.clientX>55&&Math.abs(start.y-e.clientY)<50)setSwipedId(item.id);else if(start&&start.id===item.id&&e.clientX-start.x>45)setSwipedId(null);swipeStart.current=null}} onPointerMove={tiltMove} onPointerLeave={tiltReset}><div className="admin-record-copy"><small className={item.is_published||item.status==='approved'?'is-published':''}>{item.status|| (item.is_published?'PUBLISHED':'DRAFT')}</small><h3>{item.title||item.requester_name|| (item.is_anonymous?'Anonymous request':'Submission')}</h3><p>{item.description||item.request_text||item.body||item.location||''}</p><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div><div className="admin-reorder-controls" aria-label="Reorder record"><button type="button" aria-label={`Move ${item.title||'record'} up`} title="Move up" disabled={items.findIndex(record=>record.id===item.id)===0||Boolean(pendingDelete)} onClick={()=>moveRecord(item.id,-1)}><ChevronUp size={15}/></button><button type="button" aria-label={`Move ${item.title||'record'} down`} title="Move down" disabled={items.findIndex(record=>record.id===item.id)===items.length-1||Boolean(pendingDelete)} onClick={()=>moveRecord(item.id,1)}><ChevronDown size={15}/></button></div><div className="admin-content-actions">{kind==='prayer_requests'?<><button type="button" onClick={()=>void update(item.id,{status:'praying'})}>Praying</button><button type="button" onClick={()=>void update(item.id,{status:'answered'})}>Answered</button><button type="button" onClick={()=>void update(item.id,{status:'archived'})}>Archive</button></>:kind==='community_posts'?<><button type="button" onClick={()=>void update(item.id,{status:'approved'})}><Check size={14}/> Approve</button><button type="button" onClick={()=>void update(item.id,{status:'rejected'})}>Reject</button></>:<><button type="button" onClick={()=>void update(item.id,{values:{is_published:!item.is_published}})}>{item.is_published?'Unpublish':'Publish'}</button><button type="button" className={holdingId===item.id?'hold-delete is-holding':'hold-delete'} aria-label="Hold to delete record" title="Hold to confirm deletion" onPointerDown={e=>{e.preventDefault();beginHold(item.id)}} onPointerUp={cancelHold} onPointerLeave={cancelHold} onPointerCancel={cancelHold} onContextMenu={e=>e.preventDefault()} onKeyDown={e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();beginHold(item.id)}}} onKeyUp={e=>{if(e.key===" "||e.key==="Enter")cancelHold()}} onBlur={cancelHold}><Trash2 size={14}/><span>{holdingId===item.id?'Hold…':'Hold to delete'}</span></button></>}</div></article>)}</div>
 </section>
}
