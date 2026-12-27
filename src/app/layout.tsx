import type { Metadata, Viewport } from 'next';
import './globals.css';
import { RadioProvider } from '@/components/RadioProvider';

export const metadata: Metadata = {
  title: 'The Bride Online Radio',
  description: 'A Christian online radio and digital ministry for worship, biblical encouragement and connection.',
  applicationName: 'The Bride Online Radio',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#10140f',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><RadioProvider>{children}</RadioProvider></body>
    </html>
  );
}
