import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
export async function POST(request:NextRequest){
 try{
  const body=await request.json();const message=typeof body.body==='string'?body.body.trim():'';
  const name=typeof body.name==='string'?body.name.trim():'';
  const anonymous=Boolean(body.isAnonymous);const postType=body.postType==='community'?'community':'testimony';
  if(message.length<5||message.length>3000)return NextResponse.json({error:'Please enter a message between 5 and 3,000 characters.'},{status:400});
  if(name.length>80)return NextResponse.json({error:'Display name is too long.'},{status:400});
  const db=await createClient();const {data:{user}}=await db.auth.getUser();
  if(!user&&!anonymous)return NextResponse.json({error:'Sign in to attach your name, or select anonymous submission.'},{status:401});
  const {error}=await db.from('community_posts').insert({user_id:anonymous?null:user?.id??null,display_name:anonymous?null:(name||user?.user_metadata?.display_name||null),post_type:postType,body:message,is_anonymous:anonymous,status:'pending'});
  if(error)return NextResponse.json({error:'The community submission service is unavailable. Please try again later.'},{status:503});
  return NextResponse.json({ok:true},{status:201});
 }catch{return NextResponse.json({error:'Unable to submit your message.'},{status:400})}
}
