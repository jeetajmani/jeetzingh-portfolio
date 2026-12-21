'use client'

import { useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'

/**
 * A link with the pulsing glow (.cta-pulse). While the mouse is over it, the pulse in progress finishes and no new
 * one starts; it starts again once the mouse leaves.
 */
export default function PulseLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const hovered = useRef(false)
  const [resting, setResting] = useState(false)

  return (
    <Link
      href={href}
      className={`cta-pulse ${resting ? 'cta-pulse--rest' : ''} ${className}`}
      onMouseEnter={() => {
        hovered.current = true
      }}
      onMouseLeave={() => {
        hovered.current = false
        setResting(false)
      }}
      // Fires each time a pulse ends and the next would begin. The sparkles and shine inside have their own
      // animations, so only react to this element's pulse.
      onAnimationIteration={(e) => {
        if (e.target === e.currentTarget && e.animationName === 'cta-pulse' && hovered.current) setResting(true)
      }}
    >
      {children}
    </Link>
  )
}
