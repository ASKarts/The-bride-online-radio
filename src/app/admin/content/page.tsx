import {redirect} from 'next/navigation';
import Link from 'next/link';
import {createClient} from '@/lib/supabase/server';
import AdminContentManager from '@/components/AdminContentManager';
export const dynamic='force-dynamic';
export default async function AdminContentPage(){
 let db;try{db=await createClient()}catch{redirect('/login?next=/admin/content')}
 const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login?next=/admin/content');
 const {data:profile}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','editor','moderator','prayer_team'].includes(profile.role||''))redirect('/');
 return <main className="admin-shell"><div className="admin-container"><AdminContentManager/></div></main>;
}
