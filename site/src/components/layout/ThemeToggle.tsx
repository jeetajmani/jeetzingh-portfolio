'use client'

import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'

type Theme = 'light' | 'dark'

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(theme)
}

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Follow OS changes until the visitor picks a theme themselves.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => {
      let saved: string | null = null
      try { saved = localStorage.getItem('theme') } catch {}
      if (!saved) applyTheme(e.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next: Theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
    const commit = () => {
      applyTheme(next)
      try { localStorage.setItem('theme', next) } catch {}
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> }
    }
    if (!doc.startViewTransition || reduceMotion || !buttonRef.current) {
      commit()
      return
    }

    // Reveal the new theme as a circle growing out of the button.
    const rect = buttonRef.current.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

    const transition = doc.startViewTransition(() => flushSync(commit))
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    }).catch(() => {})
  }

  // Both icons are always rendered; CSS picks one from the .dark class, so the server and client markup match.
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Switch between light and dark mode"
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg transition-colors hover:border-fg cursor-pointer ${className}`}
    >
      <Sun
        size={20}
        aria-hidden="true"
        className="absolute transition-all duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] rotate-90 scale-0 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100"
      />
      <Moon
        size={20}
        aria-hidden="true"
        className="absolute transition-all duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] rotate-0 scale-100 opacity-100 dark:-rotate-90 dark:scale-0 dark:opacity-0"
      />
    </button>
  )
}
