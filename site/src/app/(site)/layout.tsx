import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

// The public site's frame. /admin (Sanity Studio) sits outside this group so it gets the whole screen.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
      <div aria-hidden="true" className="site-grain" />
    </div>
  )
}
