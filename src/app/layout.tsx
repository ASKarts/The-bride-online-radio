import type { Metadata, Viewport } from 'next';
import './globals.css';
import './redesign.css';
import './brand-overrides.css';
export const metadata:Metadata={
 title:'The Bride Online Radio',
 description:'Listen, reflect and grow through worship, Scripture and ministry resources.',
 applicationName:'The Bride Online Radio',
 appleWebApp:{capable:true,title:'The Bride Radio',statusBarStyle:'black-translucent'},
};
export const viewport:Viewport={themeColor:'#101211',width:'device-width',initialScale:1,viewportFit:'cover'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
