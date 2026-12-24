'use client';
import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowUp, BookOpen, CheckCircle2, LoaderCircle, Sparkles, Waves } from 'lucide-react';
type Message={role:'user'|'assistant';content:string};
const prompts=['Help me understand a Bible passage','Explain the meaning of grace','Help me prepare a short devotional'];
export default function PhosPage(){
 const [messages,setMessages]=useState<Message[]>([]),[input,setInput]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function send(event?:FormEvent,suggested?:string){
  event?.preventDefault();const text=(suggested||input).trim();if(!text||busy)return;
  const userMessage:Message={role:'user',content:text};
  const next:Message[]=[...messages,userMessage].slice(-18);
  setMessages(next);setInput('');setBusy(true);setError('');
  try{
   const response=await fetch('/api/phos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next})});
   const result=await response.json();if(!response.ok)throw new Error(result.error||'Phos could not respond. Please try again.');
   const answer=result.answer||result.reply||result.message||result.output_text;
   if(typeof answer!=='string'||!answer.trim())throw new Error('Phos returned an empty response.');
   const assistantMessage:Message={role:'assistant',content:answer};
   setMessages(current=>[...current,assistantMessage].slice(-20));
  }catch(err){setError(err instanceof Error?err.messag¶»§q«^