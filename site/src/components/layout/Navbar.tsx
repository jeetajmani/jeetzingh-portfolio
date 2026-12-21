'use client';
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const links = [
  { href: '/mywork', label: 'My Work' },
  { href: '/whatido', label: 'What I do' },
  { href: '/about', label: 'About me' },
]

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-bg/90 text-fg backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 md:px-8">
        <Link
          href="/"
          onClick={closeMenu}
          className="text-2xl font-black tracking-[0.02em] transition-colors hover:text-brand-text"
          style={{ fontStretch: '75%' }}
        >
          JEETZINGH
        </Link>

        <div className="flex items-center gap-3 md:gap-7">
          {/* Desktop links */}
          <div className="hidden items-center gap-7 md:flex">
            {links.map(({ href, label }) => {
              const isActive = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative pb-0.5 text-[15px] font-medium transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-brand after:transition-all after:duration-300 ${
                    isActive ? 'text-fg after:w-full' : 'text-subtle hover:text-fg after:w-0 hover:after:w-full'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center bg-brand px-5 text-[15px] font-semibold text-brand-ink transition-opacity hover:opacity-85"
            >
              Let’s work
            </Link>
          </div>

          <ThemeToggle />

          {/* Mobile menu button */}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center text-fg md:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
          isMenuOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="border-t border-line bg-bg px-4 pb-4 pt-2">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={closeMenu}
              className={`block border-b border-line py-3 text-lg font-bold uppercase ${
                pathname === href ? 'text-brand-text' : 'text-fg'
              }`}
              style={{ fontStretch: '80%' }}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/contact"
            onClick={closeMenu}
            className="mt-4 flex min-h-12 items-center justify-center bg-brand font-semibold text-brand-ink"
          >
            Let’s work
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
