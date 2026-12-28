'use client';
import {useEffect,useState} from 'react';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
export default function DecodeHeadline({text,className}:{text:string;className?:string}){
 const [display,setDisplay]=useState(text);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let frame=0;const total=18;
  const timer=window.setInterval(()=>{
   frame++;
   const resolved=Math.floor((frame/total)*text.length);
   setDisplay(text.split('').map((char,index)=>char===' '? ' ':index<resolved?char:alphabet[Math.floor(Math.random()*alphabet.length)]).join(''));
   if(frame>=total){window.clearInterval(timer);setDisplay(text)}
  },34);
  return()=>window.clearInterval(timer);
 },[text]);
 return <span className={className} aria-label={text}><span aria-hidden="true">{display}</span></span>;
}
