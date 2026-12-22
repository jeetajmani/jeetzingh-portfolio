import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Turntable from '@/components/layout/Turntable'
import { PlaybackProvider } from '@/components/work/PlaybackProvider'
import { getTracks } from '@/sanity/queries'

// The public site's frame. /admin (Sanity Studio) sits outside this group so it gets the whole screen.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // Without the waveforms, which only the pages that draw them need. If the tracks can't be loaded, the site
  // simply shows no turntable.
  const tracks = await getTracks().then((all) => all.map((t) => ({ ...t, peaks: null })), () => [])

  return (
    <PlaybackProvider tracks={tracks}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
        <Turntable />
        <div aria-hidden="true" className="site-grain" />
      </div>
    </PlaybackProvider>
  )
}
