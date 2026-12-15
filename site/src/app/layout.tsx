import '../styles/globals.css'
import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import { Analytics } from "@vercel/analytics/react"

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo'
})

export const metadata: Metadata = {
  title: 'JEETZINGH | Mixing, Recording & Production',
  description: 'JEETZINGH is a mix engineer, recording engineer and producer for Pop, R&B, Hip-Hop, Afrobeats and Latin. Request a quote for your next record.',
  appleWebApp: { title: 'JEETZINGH' },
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
