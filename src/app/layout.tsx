import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navigation  from '@/components/layout/Navigation';
import BottomNav   from '@/components/layout/BottomNav';
import { ToastProvider } from '@/components/ui/Toast';

export const metadata: Metadata = {
  title:       'GYMVERSE — Level Up Your Training',
  description: 'Retro-inspired fitness tracker with 1300+ exercises with animated GIFs, workout builder, and session tracking.',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💪</text></svg>",
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor:           '#0a0a0a',
  width:                'device-width',
  initialScale:         1,
  maximumScale:         1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-pixel-black">
        <ToastProvider>
          <Navigation />
          {/* Extra bottom padding on mobile for the bottom nav */}
          <main className="max-w-7xl mx-auto px-4 py-6 md:px-6 lg:px-8 pb-24 md:pb-8">
            {children}
          </main>
          <BottomNav />
        </ToastProvider>
      </body>
    </html>
  );
}
