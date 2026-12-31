import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import './cathedral.css';
import './account.css';
import './editorial-system.css';
import './artwork-experience.css';
import { AppShell } from '@/components/AppShell';
import { RadioProvider } from '@/components/RadioProvider';

export const metadata: Metadata = {
  title: { default: 'The Bride Online Radio', template: '%s | The Bride Online Radio' },
  description: 'Worship, teaching and encouragement from The Bride Online Radio. Listen to In His Presence and explore ministry resources.',
  applicationName: 'The Bride Online Radio',
  openGraph: {
    title: 'The Bride Online Radio',
    description: 'Worship, teaching and encouragement. Listen to In His Presence.',
    type: 'website',
    siteName: 'The Bride Online Radio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Bride Online Radio',
    description: 'Worship, teaching and encouragement. Listen to In His Presence.',
  },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#090909',
};
const themeInit = `try{var t=localStorage.getItem('bride-theme')==='light'?'light':'dark';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',t==='light'?'#f7f7f4':'#090909');}catch(e){document.documentElement.dataset.theme='dark';document.documentElement.style.colorScheme='dark';}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><Script id="bride-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body><RadioProvider><AppShell>{children}</AppShell></RadioProvider></body></html>;
}
