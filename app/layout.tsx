import type { Metadata, Viewport } from 'next'
import '@/components/lime/styles.css'
import './globals.css'
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration'
import { LimePortalProvider } from '@/lib/lime/portal'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Matches Lime's --page so the status bar blends into the app.
  themeColor: '#ffffff',
}

export const metadata: Metadata = {
  title: 'Deutsch Lernen',
  description: 'Learn German vocabulary with flashcards',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Deutsch Lernen',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className="h-full">
      <head>
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="lime min-h-full">
        <LimePortalProvider>
          <div className="min-h-dvh bg-page text-fg">{children}</div>
        </LimePortalProvider>
        <ServiceWorkerRegistration />
      </body>
    </html>
  )
}
