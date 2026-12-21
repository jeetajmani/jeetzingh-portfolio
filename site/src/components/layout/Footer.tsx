import Link from 'next/link'
import SocialLinks from './SocialLinks'

const links = [
  { href: '/mywork', label: 'My Work' },
  { href: '/whatido', label: 'What I do' },
  { href: '/about', label: 'About me' },
  { href: '/contact', label: 'Contact' },
]

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-line bg-bg text-fg">
      <div className="container mx-auto flex flex-col gap-10 px-4 py-12 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="flex flex-col gap-2">
            <Link href="/" className="text-4xl font-black" style={{ fontStretch: '75%' }}>
              JEETZINGH
            </Link>
            <p className="text-subtle">Producer &amp; engineer, crafting incredibly good records with artists.</p>
          </div>
          <SocialLinks />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-subtle">
          <p>© {currentYear} JEETZINGH. All rights reserved.</p>
          <nav className="flex flex-wrap gap-6" aria-label="Footer">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} className="transition-colors hover:text-fg">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}

export default Footer
