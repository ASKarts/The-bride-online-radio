import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import AdminContentManager,{type Kind} from '@/components/AdminContentManager';
export const dynamic='force-dynamic';
const validKinds:Kind[]=['sermons','schedule','events','announcements','prayer_requests','community_posts'];
export default async function AdminContentPage({searchParams}:{searchParams:Promise<{kind?:string}>}){
 let db;try{db=await createClient()}catch{redirect('/login?next=/admin/content')}
 const authResult=await db.auth.getUser().catch(()=>null);const user=authResult?.data.user??null;if(!user)redirect('/login?next=/admin/content');
 const {data:profile}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','editor','moderator','prayer_team'].includes(profile.role||''))redirect('/');
 const params=await searchParams;
 const initialKind=validKinds.includes(params.kind as Kind)?params.kind as Kind:'sermons';
 return <main className="admin-shell"><div className="admin-container"><AdminContentManager initialKind={initialKind}/></div></main>;
}
