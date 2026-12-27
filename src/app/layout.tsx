import type { Metadata, Viewport } from 'next';
import './globals.css';
import './brand-overrides.css';
import './modern-system.css';
import './redesign.css';
import { AppShell } from '@/components/AppShell';
import { RadioProvider } from '@/components/RadioProvider';
export const metadata: Metadata = {title:'The Bride Online Radio',description:'Worship, teaching and encouragement from The Bride Online Radio.',applicationName:'The Bride Online Radio'};
export const viewport: Viewport = {width:'device-width',initialScale:1,themeColor:'#0B0814'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><RadioProvider><AppShell>{children}</AppShell></RadioProvider></body></html>}
