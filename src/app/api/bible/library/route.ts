import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
const translations=['WEB','KJV','TWI_AKUAPEM','NIV','NKJV'];
async function session(){const db=await createClient();const {data:{user}}=await db.auth.getUser();return {db,user};}
export async function GET(){
 try{const {db,user}=await session();if(!user)return NextResponse.json({error:'Sign in to sync your Bible library.'},{status:401});
  const [bookmarks,notes,highlights]=await Promise.all([
   db.from('bible_bookmarks').select('verse_ref,translation,created_at').eq('user_id',user.id),
   db.from('bible_notes').select('verse_ref,translation,note_text,updated_at').eq('user_id',user.id),
   db.from('bible_highlights').select('verse_ref,translation,highlight_color').eq('user_id',user.id)
  ]);
  if(bookmarks.error||notes.error||highlights.error)return NextResponse.json({error:'Could not sync your Bible library.'},{status:503});
  return NextResponse.json({bookmarks:bookmarks.data||[],notes:notes.data||[],highlights:highlights.data||[]},{headers:{'Cache-Control':'private, no-store'}});
 }catch{return NextResponse.json({error:'Bible library unavailable.'},{status:500})}
}
export async function POST(request:NextRequest){
 try{const body=await request.json();const {db,user}=await session();if(!user)return NextResponse.json({error:'Sign in to sync your Bible library.'},{status:401});
  const kind=String(body.kind||''),verseRef=String(body.verseRef||''),translation=String(body.translation||'WEB');
  if(!['bookmark','note','highlight'].includes(kind)||!/^([A-Z0-9]{3}\\.[0-9]{1,3})(?::[0-9]{1,3})?$/.test(verseRef)||!translations.includes(translation))return NextResponse.json({error:'Invalid Bible library entry.'},{status:400});
  let result;
  if(kind==='bookmark')result=await db.from('bible_bookmarks').upsert({user_id:user.id,verse_ref:verseRef,translation},{onConflict:'user_id,verse_ref,translation'});
  else if(kind==='note'){const note=String(body.value||'').trim();if(!note)return NextResponse.json({error:'A note cannot be empty.'},{status:400});if(note.length>3000)return NextResponse.json({error:'Note is too long.'},{status:400});result=await db.from('bible_notes').upsert({user_id:user.id,verse_ref:verseRef,translation,note_text:note},{onConflict:'user_id,verse_ref,translation'});}
  else {const color=['gold','sage','rose','blue'].includes(body.value)?body.value:'gold';result=await db.from('bible_highlights').upsert({user_id:user.id,verse_ref:verseRef,translation,highlight_color:color},{onConflict:'user_id,verse_ref,translation'});}
  if(result.error)return NextResponse.json({error:'Could not save this Bible library item.'},{status:503});
  return NextResponse.json({ok:true},{status:201});
 }catch{return NextResponse.json({error:'Invalid Bible library request.'},{status:400})}
}
export async function DELETE(request:NextRequest){
 try{const body=await request.json();const {db,user}=await session();if(!user)return NextResponse.json({error:'Sign in to sync your Bible library.'},{status:401});
  const kind=String(body.kind||''),verseRef=String(body.verseRef||''),translation=String(body.translation||'WEB');
  if(!['bookmark','highlight','note'].includes(kind)||!/^([A-Z0-9]{3}\\.[0-9]{1,3})(?::[0-9]{1,3})?$/.test(verseRef)||!translations.includes(translation))return NextResponse.json({error:'Invalid Bible library entry.'},{status:400});
  const table=kind==='bookmark'?'bible_bookmarks':kind==='highlight'?'bible_highlights':'bible_notes';
  const {error}=await db.from(table).delete().eq('user_id',user.id).eq('verse_ref',verseRef).eq('translation',translation);
  if(error)return NextResponse.json({error:'Could not remove this Bible library item.'},{status:503});
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'Invalid Bible library request.'},{status:400})}
}
