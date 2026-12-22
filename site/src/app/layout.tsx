import '../styles/globals.css'
import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import { Analytics } from "@vercel/analytics/react"
import { SITE_URL } from '@/lib/site'

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo'
})

const title = 'JEETZINGH | Producer & Engineer'
const description =
  'JEETZINGH is a producer and engineer based in British Columbia, Canada, making records with artists across Pop, R&B, Hip-Hop, Afrobeats and Latin. Let’s make your next one.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  appleWebApp: { title: 'JEETZINGH' },
  // Link previews in messages and social apps. The image is src/app/opengraph-image.png (and twitter-image.png).
  openGraph: { type: 'website', siteName: 'JEETZINGH', url: '/', title, description, locale: 'en_CA' },
  twitter: { card: 'summary_large_image', title, description },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

// Runs before first paint: use the saved choice, otherwise the OS setting, so the page never flashes the wrong theme.
const themeScript = `(function(){try{var s=localStorage.getItem('theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.add(d?'dark':'light');}catch(e){}})();`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
