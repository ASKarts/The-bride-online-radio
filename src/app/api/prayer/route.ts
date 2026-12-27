import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
export async function POST(request:NextRequest){
 try{
  const body=await request.json();
  const text=typeof body.request==='string'?body.request.trim():'';
  const name=typeof body.name==='string'?body.name.trim():'';
  const isAnonymous=Boolean(body.isAnonymous);
  if(text.length<5||text.length>3000)return NextResponse.json({error:'Please enter a request between 5 and 3,000 characters.'},{status:400});
  if(name.length>80)return NextResponse.json({error:'Name is too long.'},{status:400});
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  if(!user&&!isAnonymous)return NextResponse.json({error:'Sign in to attach your name, or choose anonymous submission.'},{status:401});
  const {error}=await db.from('prayer_requests').insert({
   user_id:isAnonymous?null:user?.id??null,
   request_text:text,
   requester_name:isAnonymous?null:(name||null),
   is_anonymous:isAnonymous,
   status:'new'
  });
  if(error)return NextResponse.json({error:'The prayer request service is not ready. Please try again later.'},{status:503});
  return NextResponse.json({ok:true},{status:201});
 }catch{return NextResponse.json({error:'Unable to submit your prayer request.'},{status:500})}
}
