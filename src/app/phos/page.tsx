import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import PhosChat from '@/components/PhosChat';

export const dynamic='force-dynamic';

export default async function PhosPage(){
  if(!process.env.OPENAI_API_KEY) redirect('/');
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect('/login?next=/phos');
  return <PhosChat/>;
}
