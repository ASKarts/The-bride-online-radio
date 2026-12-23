import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'The Bride Online Radio',
  description: 'A place to listen, grow, pray, and stay connected.',
  applicationName: 'The Bride Online Radio App',
  appleWebApp: { capable: true, title: 'The Bride Radio', statusBarStyle: 'black-translucent' }
};
export const viewport: Viewport = { themeColor: '#090812', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
