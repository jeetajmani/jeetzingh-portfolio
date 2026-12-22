'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { LoaderCircle, Minus, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useElapsed, usePlayback } from '@/components/work/PlaybackProvider'

const STORAGE_KEY = 'turntable'

// Tonearm angles (degrees from straight down) for the drawing below: parked beside the record, on the outer
// groove, and at the edge of the label. In between, the arm follows the clip's progress like a real one.
const ARM_REST = 15
const ARM_START = 26
const ARM_END = 46

function Tonearm() {
  const { playing, length } = usePlayback()
  const elapsed = useElapsed()
  const progress = length ? Math.min(1, elapsed / length) : 0
  const angle = playing ? ARM_START + (ARM_END - ARM_START) * progress : ARM_REST
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <circle cx="176" cy="28" r="15" fill="#2b2b2b" stroke="#444" />
      <g className="tonearm" style={{ transform: `rotate(${angle}deg)` }}>
        <rect x="171" y="6" width="10" height="13" fill="#8d8d8d" />
        <path d="M176 18V121" stroke="#d6d6d6" strokeWidth="3" />
        <path d="M171 117h10v18h-10z" fill="#50b0e7" />
      </g>
      <circle cx="176" cy="28" r="5" fill="#d6d6d6" />
    </svg>
  )
}

/** The record player in the corner of every page. It plays through the preview clips from /admin. */
export default function Turntable() {
  const { current, playing, loading, toggle, step, previous } = usePlayback()
  const pathname = usePathname()
  const [putAway, setPutAway] = useState(false)
  const [crowded, setCrowded] = useState(false)

  // Remember for this visit if it was put away. Read after mount so the server and client markup match.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === 'tucked') setPutAway(true)
    } catch {}
  }, [])
  // Slide aside on the Work page, which has its own player, and while the homepage's studio session is on screen,
  // so the deck doesn't sit on its mixer.
  useEffect(() => {
    const session = document.getElementById('session')
    if (!session) {
      setCrowded(pathname === '/mywork')
      return
    }
    const observer = new IntersectionObserver(([entry]) => setCrowded(entry.isIntersecting))
    observer.observe(session)
    return () => {
      observer.disconnect()
      setCrowded(false)
    }
  }, [pathname])

  const tuck = (next: boolean) => {
    setPutAway(next)
    if (!next) setCrowded(false) // asked for it back, so show it anyway
    try { sessionStorage.setItem(STORAGE_KEY, next ? 'tucked' : 'open') } catch {}
  }

  if (!current) return null

  const art = current.coverUrl ? `${current.coverUrl}?w=160&h=160&fit=crop&auto=format` : null
  const busy = loading && !playing
  // On phones the Work page's own player has every control, and the deck would cover its queue.
  const hidden = pathname === '/mywork' ? 'max-md:hidden' : ''

  const label = `${playing ? 'Pause' : 'Play'} ${current.title} by ${current.artist}`
  const Icon = busy ? LoaderCircle : playing ? Pause : Play

  const record = (
    <span className={`vinyl ${playing ? 'vinyl--on' : ''}`}>
      <span className="vinyl-disc">
        <span className="vinyl-label" style={art ? { backgroundImage: `url("${art}")` } : undefined} />
      </span>
    </span>
  )

  if (putAway || crowded) {
    return (
      <button
        type="button"
        onClick={() => tuck(false)}
        aria-label="Bring back the record player"
        className={`fixed right-0 bottom-6 z-40 h-20 w-11 cursor-pointer overflow-hidden ${hidden}`}
      >
        <span className="absolute inset-y-0 left-0 block w-20">{record}</span>
      </button>
    )
  }

  return (
    <aside aria-label="Record player" className={`fixed right-4 bottom-4 z-40 md:right-7 md:bottom-5 ${hidden}`}>
      {/* Phones: just the record, so it stays clear of the page. */}
      <button type="button" onClick={toggle} aria-label={label} className="relative block h-[76px] w-[76px] cursor-pointer rounded-full md:hidden">
        {record}
        <span className="absolute inset-0 m-auto flex h-8 w-8 items-center justify-center rounded-full bg-brand text-brand-ink">
          <Icon size={16} aria-hidden="true" className={busy ? 'animate-spin' : ''} />
        </span>
      </button>

      <div className="hidden w-[188px] bg-[#161616] text-white shadow-[8px_8px_0_var(--color-brand)] ring-1 ring-white/15 md:block">
        <div className="relative aspect-[200/160]">
          <button
            type="button"
            onClick={toggle}
            aria-label={label}
            className="group absolute top-[6.25%] left-[5%] aspect-square w-[70%] cursor-pointer rounded-full"
          >
            {record}
            <span
              className={`absolute inset-0 m-auto flex h-10 w-10 items-center justify-center rounded-full bg-brand text-brand-ink transition-opacity ${
                playing ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : ''
              }`}
            >
              <Icon size={18} aria-hidden="true" className={busy ? 'animate-spin' : ''} />
            </span>
          </button>
          <Tonearm />
          <button
            type="button"
            onClick={() => tuck(true)}
            aria-label="Put the record player away"
            className="absolute right-0 bottom-0 inline-flex h-9 w-9 cursor-pointer items-center justify-center text-white/60 hover:text-white"
          >
            <Minus size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center border-t border-white/15 pl-3">
          <p className="min-w-0 flex-1 py-2 leading-tight">
            <span className="block truncate text-sm font-bold">{current.title}</span>
            <span className="block truncate text-xs text-white/65">{playing ? current.artist : 'Drop the needle'}</span>
          </p>
          <button type="button" onClick={previous} aria-label="Previous record" className="inline-flex h-11 w-8 cursor-pointer items-center justify-center text-white/75 hover:text-white">
            <SkipBack size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next record" className="inline-flex h-11 w-8 cursor-pointer items-center justify-center text-white/75 hover:text-white">
            <SkipForward size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  )
}
