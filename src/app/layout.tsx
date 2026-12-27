import type { Metadata, Viewport } from 'next';
import './globals.css';
import './brand-overrides.css';
import './modern-system.css';
import { AppShell } from '@/components/AppShell';
import { RadioProvider } from '@/components/RadioProvider';

export const metadata: Metadata = {
  title: 'The Bride Online Radio',
  description: 'A Christian radio and digital ministry sharing worship, biblical teaching and encouragement.',
  applicationName: 'The Bride Online Radio',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#111b1b',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><RadioProvider><AppShell>{children}</AppShell></RadioProvider></body>
    </html>
  );
}
