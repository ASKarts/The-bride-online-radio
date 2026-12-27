'use client';
import { Share2 } from 'lucide-react';
export default function ShareVerseButton(){const share=async()=>{const text='“Be still, and know that I am God.” — Psalm 46:10';if(navigator.share){await navigator.share({title:'Verse of the day',text,url:window.location.href});}else if(navigator.clipboard){await navigator.clipboard.writeText(text);}};return <button type="button" onClick={()=>void share()} aria-label="Share verse"><Share2 size={17}/> Share</button>}
