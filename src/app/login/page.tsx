'use client';
import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Waves, Mail, LockKeyhole, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [mode, setMode] = useState<'signin'|'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const supabase = createClient();
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback`, data: { display_name: name.trim() } },
        });
        if (error) throw error;
        if (!data.session) setNotice('Check your email for a confirmation link to finish creating your account.');
        else window.location.href = '/';
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = '/';
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Authentication could not be completed.'); }
    finally { setBusy(false); }
  }

  async function sendMagicLink() {
    setBusy(true); setError(''); setNotice('');
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });
      if (error) throw error;
      setNotice('A secure sign-in link has been sent if the address is eligible. Check your inbox.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not send sign-in link.'); }
    finally { setBusy(false); }
  }

  return <main className="login-shell"><div className="login-glow"/><section className="login-card"><Link href="/" className="login-brand"><span><Waves size={22}/></span><b>THE BRIDE <small>ONLINE RADIO</small></b></Link><div className="login-kicker"><Sparkles size={14}/> YOUR SPACE OF FAITH</div><h1>{mode==='signin'?'Welcome back.':'Make room for more.'}</h1><p className="login-copy">Sign in to keep your library, reflections, and listening experience close.</p>
    <div className="login-tabs"><button className={mode==='signin'?'active':''} onClick={()=>{setMode('signin');setError('');setNotice('');}}>Sign in</button><button className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setError('');setNotice('');}}>Create account</button></div>
    <form onSubmit={submit} className="login-form">{mode==='signup'&&<label>Your name<input value={name} onChange={e=>setName(e.target.value)} placeholder="How should we address you?" autoComplete="name" required maxLength={80}/></label>}<label>Email address<span className="login-input"><Mail size={16}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required/></span></label><label>Password<span className="login-input"><LockKeyhole size={16}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={mode==='signin'?'current-password':'new-password'} minLength={8} required/></span></label><button className="login-submit" disabled={busy}>{busy?'Please wait…':mode==='signin'?'Sign in':'Create account'}</button></form>
    <button className="magic-link" disabled={busy||!email.includes('@')} onClick={sendMagicLink}>Email me a password-free sign-in link</button>{notice&&<p className="login-notice" role="status">{notice}</p>}{error&&<p className="login-error" role="alert">{error}</p>}<p className="login-legal">By continuing, you agree to use this community respectfully. Your account data is handled according to the platform privacy policy.</p><Link href="/" className="back-home">← Back to the radio</Link></section></main>;
}