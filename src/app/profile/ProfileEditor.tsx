'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, CheckCircle2, LogOut, ShieldCheck, UserRound } from 'lucide-react';

export default function ProfileEditor({userId,email,displayName,bio,role,joinedAt}:{userId:string;email:string;displayName:string;bio:string;role:string;joinedAt:string}) {
  const [name,setName]=useState(displayName);
  const [about,setAbout]=useState(bio);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const router=useRouter();
  const staff=['admin','editor','moderator','prayer_team'].includes(role);

  async function save(event:FormEvent) {
    event.preventDefault();setBusy(true);setMessage('');setError('');
    try {
      const supabase=createClient();
      const {data:{user},error:userError}=await supabase.auth.getUser();
      if(userError)throw userError;
      if(!user||user.id!==userId)throw new Error('Your session has expired. Please sign in again.');
      const {error:updateError}=await supabase.from('profiles').update({
        display_name:name.trim(),
        bio:about.trim(),
        updated_at:new Date().toISOString()
      }).eq('id',userId);
      if(updateError)throw updateError;
      setMessage('Your profile has been updated.');
      router.refresh();
    } catch(e) {setError(e instanceof Error?e.message:'Your profile could not be saved.');}
    finally{setBusy(false);}
  }

  async function signOut() {
    setBusy(true);
    const {error}=await createClient().auth.signOut();
    if(error){setError(error.message);setBusy(false);return;}
    window.location.href='/';
  }

  return <main className="account-page">
    <div className="account-wrap">
      <Link href="/" className="account-back"><ArrowLeft size={16}/> Back to The Bride Online Radio</Link>
      <header className="account-heading">
        <span className="account-eyebrow"><UserRound size={15}/> YOUR ACCOUNT</span>
        <h1>Your profile.</h1>
        <p>Your personal space on The Bride Online Radio. Your sign-in is active.</p>
      </header>
      <section className="account-card">
        <div className="account-identity">
          <span className="account-avatar"><UserRound size={28}/></span>
          <div><strong>{name.trim()||'Radio listener'}</strong><span>{email}</span></div>
          <span className="account-status"><i/> Signed in</span>
        </div>
        <div className="account-role"><ShieldCheck size={17}/><span>Account access</span><strong>{role.replace('_',' ')}</strong></div>
        <form className="account-form" onSubmit={save}>
          <label>Display name<input value={name} onChange={e=>setName(e.target.value)} maxLength={80} placeholder="Your name" required/></label>
          <label>Email address<input value={email} readOnly aria-readonly="true"/></label>
          <label>About you <span className="account-optional">Optional</span><textarea value={about} onChange={e=>setAbout(e.target.value)} rows={4} maxLength={400} placeholder="A short introduction (optional)"/></label>
          <button className="account-save" disabled={busy}>{busy?'Saving…':'Save profile'}</button>
        </form>
        {message&&<p className="account-message"><CheckCircle2 size={16}/>{message}</p>}
        {error&&<p className="account-error" role="alert">{error}</p>}
        <div className="account-footer">
          {staff&&<Link href="/admin" className="account-admin-link"><ShieldCheck size={16}/> Open ministry admin dashboard</Link>}
          <button className="account-signout" onClick={signOut} disabled={busy}><LogOut size={16}/> Sign out</button>
        </div>
      </section>
      <p className="account-footnote">Member since {new Date(joinedAt).toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'})}.</p>
    </div>
  </main>;
}
