import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
const config={
 sermons:{table:'sermons',roles:['admin','editor'],fields:['title','description','speaker','series','scripture_reference','audio_url','image_url','duration_seconds','is_published']},
 schedule:{table:'programme_schedule',roles:['admin','editor'],fields:['title','description','day_of_week','start_time','end_time','timezone','host','is_published']},
 events:{table:'ministry_events',roles:['admin','editor'],fields:['title','description','starts_at','ends_at','location','image_url','registration_url','is_published']},
 announcements:{table:'announcements',roles:['admin','editor'],fields:['title','body','image_url','is_published']},
 prayer_requests:{table:'prayer_requests',roles:['admin','prayer_team'],fields:[]},
 community_posts:{table:'community_posts',roles:['admin','moderator'],fields:[]}
} as const;
type Kind=keyof typeof config;
async function authorize(kind:string){const item=config[kind as Kind];if(!item)return {error:'Unknown content type.',status:400 as const};const db=await createClient();const authResult=await db.auth.getUser().catch(()=>null);const user=authResult?.data.user??null;if(!user)return {error:'Sign in required.',status:401 as const};const {data:profile}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();if(!profile||!(item.roles as readonly string[]).includes(profile.role))return {error:'You do not have permission to manage this content.',status:403 as const};return {db,user,role:profile.role,item};}
function clean(values:Record<string,unknown>,allowed:readonly string[]){return Object.fromEntries(Object.entries(values).filter(([key,value])=>allowed.includes(key)&&value!==undefined));}
export async function GET(request:NextRequest){
 const kind=request.nextUrl.searchParams.get('kind')||'sermons';const auth=await authorize(kind);if('error'in auth)return NextResponse.json({error:auth.error},{status:auth.status});
 const {data,error}=await auth.db.from(auth.item.table).select('*').order('created_at',{ascending:false}).limit(100);
 if(error)return NextResponse.json({error:'Could not load this management list.'},{status:500});
 return NextResponse.json({items:data||[]},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request:NextRequest){
 try{
  const body=await request.json();const kind=String(body.kind||'');const auth=await authorize(kind);
  if('error'in auth)return NextResponse.json({error:auth.error},{status:auth.status});
  if(['prayer_requests','community_posts'].includes(kind))return NextResponse.json({error:'Submissions are reviewed through the moderation queue.'},{status:400});
  const values=clean(body.values||{},auth.item.fields as readonly string[]);
  if(kind==='sermons'&&values.is_published===true&&!(typeof values.audio_url==='string'&&values.audio_url.trim()))return NextResponse.json({error:'Attach a sermon audio file before publishing this message.'},{status:400});
  if('is_published'in values&&values.is_published===true&&(kind==='sermons'||kind==='announcements'))values.published_at=new Date().toISOString();
  const {data,error}=await auth.db.from(auth.item.table).insert({...values,created_by:auth.user.id,updated_by:auth.user.id}).select('*').single();
  if(error)return NextResponse.json({error:'Could not save. Check required fields and values.'},{status:400});
  return NextResponse.json({item:data},{status:201});
 }catch{return NextResponse.json({error:'Invalid management request.'},{status:400})}
}
export async function PATCH(request:NextRequest){
 try{
  const body=await request.json();const kind=String(body.kind||'');const id=String(body.id||'');const auth=await authorize(kind);
  if('error'in auth)return NextResponse.json({error:auth.error},{status:auth.status});
  if(!id)return NextResponse.json({error:'A record ID is required.'},{status:400});
  let values:Record<string,unknown>={};
  if(kind==='prayer_requests'){
   if(!['admin','prayer_team'].includes(auth.role))return NextResponse.json({error:'Prayer team access required.'},{status:403});
   if(!['new','praying','answered','archived'].includes(body.status))return NextResponse.json({error:'Invalid prayer status.'},{status:400});
   values={status:body.status,assigned_to:body.assigned_to||null};
  }else if(kind==='community_posts'){
   if(!['admin','moderator'].includes(auth.role))return NextResponse.json({error:'Moderator access required.'},{status:403});
   if(!['pending','approved','rejected'].includes(body.status))return NextResponse.json({error:'Invalid moderation status.'},{status:400});
   values={status:body.status,moderated_by:auth.user.id,moderated_at:new Date().toISOString(),published_at:body.status==='approved'?new Date().toISOString():null};
  }else{
   values=clean(body.values||{},auth.item.fields as readonly string[]);
   values.updated_by=auth.user.id;
   if(kind==='sermons'&&values.is_published===true){
    const {data:existing,error:lookupError}=await auth.db.from('sermons').select('audio_url').eq('id',id).maybeSingle();
    if(lookupError)return NextResponse.json({error:'Could not verify the sermon audio file.'},{status:500});
    const audioUrl=typeof values.audio_url==='string'?values.audio_url:existing?.audio_url;
    if(typeof audioUrl!=='string'||!audioUrl.trim())return NextResponse.json({error:'Attach a sermon audio file before publishing this message.'},{status:400});
   }
   if('is_published'in values&&(kind==='sermons'||kind==='announcements'))values.published_at=values.is_published?new Date().toISOString():null;
  }
  const {data,error}=await auth.db.from(auth.item.table).update(values).eq('id',id).select('*').single();
  if(error)return NextResponse.json({error:'Could not update this record.'},{status:400});
  return NextResponse.json({item:data});
 }catch{return NextResponse.json({error:'Invalid management request.'},{status:400})}
}
export async function DELETE(request:NextRequest){
 try{
  const body=await request.json();const kind=String(body.kind||'');const id=String(body.id||'');const auth=await authorize(kind);
  if('error'in auth)return NextResponse.json({error:auth.error},{status:auth.status});
  if(auth.role!=='admin')return NextResponse.json({error:'Only an administrator can delete records.'},{status:403});
  if(!id)return NextResponse.json({error:'A record ID is required.'},{status:400});
  const {error}=await auth.db.from(auth.item.table).delete().eq('id',id);
  if(error)return NextResponse.json({error:'Could not delete this record.'},{status:400});
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'Invalid management request.'},{status:400})}
}
