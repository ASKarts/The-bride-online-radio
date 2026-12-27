'use client';
import {FormEvent,useState} from 'react';
import Link from 'next/link';
import {ArrowLeft,Eye,EyeOff,Headphones,LockKeyhole,Mail,Radio,ShieldCheck,Sparkles} from 'lucide-react';
import {createClient} from '@/lib/supabase/client';

export default function LoginPage(){
 const [mode,setMode]=useState<'signin'|'signup'>('signin');
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [name,setName]=useState('');
 const [notice,setNotice]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [showPassword,setShowPassword]=useState(false);
 async function submit(event:FormEvent){event.preventDefault();setBusy(true);setError('');setNotice('');try{const supabase=createClient();if(mode==='signup'){const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:`${window.location.origin}/auth/callback`,data:{display_name:name.trim()}}});if(error)throw error;if(!data.session)setNotice('Check your email for a confirmation link to finish creating your account.');else window.location.href='/';}else{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;window.location.href='/';}}catch(e){setError(e instanceof Error?e.message:'Authentication could not be completed.');}finally{setBusy(false)}}
 async function magic(){setBusy(true);setError('');setNotice('');try{const {error}=await createClient().auth.signInWithOtp({email,options:{emailRedirectTo:`${window.location.origin}/auth/callback`}});if(error)throw error;setNotice('A secure sign-in link has been sent if the address is eligible. Check your inbox.');}catch(e){setError(e instanceof Error?e.message:'Could not send sign-in link.')}finally{setBusy(false)}}
 return <main className="br-auth-page">
  <section className="br-auth-visual" aria-label="Worship gathering">
   <div className="br-auth-photo"/>
   <div className="br-auth-visual-copy"><Link href="/" className="br-auth-brand"><span><Radio size={19}/></span><b>THE BRIDE <small>ONLINE RADIO</small></b></Link><div><p className="br-auth-overline"><i/> IN HIS PRESENCE</p><h1>A place to pause.<br/><em>A space to grow.</em></h1><p>Worship, teaching and encouragement for every season of your journey.</p></div><small className="br-auth-foot">WORSHIP · TEACHING · COMMUNITY</small></div>
  </section>
  <section className="br-auth-panel">
   <Link href="/" className="br-auth-back"><ArrowLeft size={16}/> Back to the radio</Link>
   <div className="br-auth-form-wrap">
    <span className="br-auth-mark"><Headphones size={22}/></span><p className="br-auth-eyebrow"><Sparkles size={14}/> YOUR SPACE OF FAITH</p>
    <h2>{mode==='signin'?'Welcome back.':'Join the community.'}</h2><p className="br-auth-intro">{mode==='signin'?'Sign in to continue your listening experience.':'Create an account to stay connected with The Bride Online Radio.'}</p>
    <div className="br-auth-tabs" role="tablist" aria-label="Account access"><button type="button" role="tab" aria-selected={mode==='signin'} className={mode==='signin'?'active':''} onClick={()=>{setMode('signin');setError('');setNotice('')}}>Sign in</button><button type="button" role="tab" aria-selected={mode==='signup'} className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setError('');setNotice('')}}>Create account</button></div>
    <form className="br-auth-form" onSubmit={submit}>
     {mode==='signup'&&<label>Your name<div className="br-auth-input"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" autoComplete="name" maxLength={80} required/></div></label>}
     <label>Email address<div className="br-auth-input"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required/></div></label>
     <label>Password<div className="br-auth-input"><LockKeyhole size={17}/><input type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='signin'?'Enter your password':'At least 8 characters'} autoComplete={mode==='signin'?'current-password':'new-password'} minLength={8} required/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
     <button className="br-auth-submit" disabled={busy}>{busy?'Please wait…':mode==='signin'?'Sign in securely':'Create account'}</button>
    </form>
    <button className="br-auth-magic" type="button" disabled={busy||!email.includes('@')} onClick={magic}>Email me a password-free sign-in link</button>
    {notice&&<p className="br-auth-notice" role="status">{notice}</p>}{error&&<p className="br-auth-error" role="alert">{error}</p>}
    <p className="br-auth-privacy"><ShieldCheck size={14}/> Your sign-in is handled securely by our authentication provider.</p>
   </div>
   <p className="br-auth-bottom">THE BRIDE ONLINE RADIO <span>·</span> IN HIS PRESENCE</p>
  </section>
 </main>
}
