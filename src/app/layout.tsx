import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import './brand-overrides.css';
import './modern-system.css';
import './redesign.css';
import './account.css';
import './craft-refinements.css';
import './desktop-redesign.css';
import './taste-refinements.css';
import './complete-redesign.css';
import { AppShell } from '@/components/AppShell';
import { RadioProvider } from '@/components/RadioProvider';
export const metadata: Metadata = {title:'The Bride Online Radio',description:'Worship, teaching and encouragement from The Bride Online Radio.',applicationName:'The Bride Online Radio'};
export const viewport: Viewport = {width:'device-width',initialScale:1,themeColor:'#000000'};
const themeInit = `try{var t=localStorage.getItem('bride-theme')==='light'?'light':'dark';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;document.querySelector('meta[name=\"theme-color\"]')?.setAttribute('content',t==='light'?'#ffffff':'#000000');}catch(e){document.documentElement.dataset.theme='dark';document.documentElement.style.colorScheme='dark';}`;
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><head><Script id="bride-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{__html:themeInit}} /></head><body><RadioProvider><AppShell>{children}</AppShell></RadioProvider></body></html>}
