import type { Metadata, Viewport } from 'next';
import { Inter, Cormorant_Garamond } from 'next/font/google';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/lib/context/theme-provider';
import {
  PWAInstallPrompt,
  OfflineIndicator,
  ServiceWorkerRegistration,
} from '@/components/pwa';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: {
    default: 'Outdoor Management System',
    template: '%s | OMS',
  },
  description:
    'Configuration-driven platform for managing outdoor resource bookings across campgrounds, RV parks, marinas, trail systems, and more.',
  keywords: [
    'campground booking',
    'RV park management',
    'marina reservation',
    'outdoor recreation',
    'resource booking',
    'park management',
  ],
  authors: [{ name: 'OMS' }],
  creator: 'OMS',
  robots: {
    index: false, // Default to no indexing for multi-tenant app
    follow: false,
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'OMS',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#06251c' },
    { media: '(prefers-color-scheme: dark)', color: '#0a1f18' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${cormorant.variable} min-h-screen antialiased`}
      >
        <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              duration: 4000,
              className: 'font-sans',
            }}
          />
          {/* PWA Components */}
          <ServiceWorkerRegistration />
          <OfflineIndicator />
          <PWAInstallPrompt />
        </ThemeProvider>
      </body>
    </html>
  );
}
