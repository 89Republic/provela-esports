import type { Metadata, Viewport } from 'next'
import { Chakra_Petch, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ClientLayout } from '@/components/client-layout'
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, pageMetadata, siteUrl } from '@/lib/share-metadata'
import './globals.css'

const provelaSans = Chakra_Petch({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-provela-sans',
  display: 'swap',
})

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  // Share previews need full addresses; this is what relative ones are resolved against.
  metadataBase: new URL(siteUrl()),
  // The fallback for any page that sets no share tags of its own.
  ...pageMetadata({ title: SITE_TITLE, shareTitle: SITE_NAME, description: SITE_DESCRIPTION }),
  generator: 'v0.app',
  icons: {
    icon: '/images/LOGOS-03.png',
    apple: '/images/LOGOS-03.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  // Lets env(safe-area-inset-bottom) report the iPhone home-indicator inset to the bottom bar.
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`font-sans antialiased bg-background text-foreground ${provelaSans.variable} ${geistMono.variable}`}
      >
        <ClientLayout>{children}</ClientLayout>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
