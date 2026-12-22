'use client'

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { formatTime } from '@/lib/clip'
import { drawWaveMask } from '@/lib/waveform'

interface Props {
  /** 0–255 heights for the clip only; empty draws a baseline. */
  peaks: number[]
  /** 0–1 through the clip. */
  progress: number
  /** Clip length in seconds, for the screen-reader value. */
  length: number
  onSeek: (fraction: number) => void
  /** Height classes; the Work page's large waveform by default. */
  heightClass?: string
}

/**
 * The clip's waveform, which is also the scrub bar.
 * As in ONE Player, the bars are drawn once into a mask over two plain colour layers: a dim one for the
 * whole clip and an accent one clipped to the part already played. Moving the playhead only changes the
 * clip, nothing is redrawn, and the colours are CSS, so they follow light/dark mode instantly.
 */
export default function Waveform({ peaks, progress, length, onSeek, heightClass = 'h-20 md:h-24' }: Props) {
  const areaRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [mask, setMask] = useState<string | null>(null)
  const dragging = useRef(false)

  useLayoutEffect(() => {
    const el = areaRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      setSize((s) => (s && s.w === r.width && s.h === r.height ? s : { w: r.width, h: r.height }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!size || size.w <= 0 || size.h <= 0) return
    setMask(drawWaveMask(peaks, size.w, size.h))
  }, [peaks, size])

  const fractionAt = (clientX: number) => {
    const r = areaRef.current?.getBoundingClientRect()
    if (!r || r.width <= 0) return 0
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width))
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    onSeek(fractionAt(e.clientX))
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) onSeek(fractionAt(e.clientX))
  }
  const onPointerUp = () => {
    dragging.current = false
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = length > 0 ? 5 / length : 0.1
    if (e.key === 'ArrowRight') onSeek(Math.min(1, progress + step))
    else if (e.key === 'ArrowLeft') onSeek(Math.max(0, progress - step))
    else if (e.key === 'Home') onSeek(0)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  const image = mask ? `url(${mask})` : 'none'
  const layer: CSSProperties = { maskImage: image, WebkitMaskImage: image, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }
  const pct = Math.min(100, Math.max(0, progress * 100))
  const clip = `inset(0 ${100 - pct}% 0 0)`

  return (
    <div
      ref={areaRef}
      role="slider"
      tabIndex={0}
      aria-label="Seek within the clip"
      aria-valuemin={0}
      aria-valuemax={Math.round(length)}
      aria-valuenow={Math.round(progress * length)}
      aria-valuetext={`${formatTime(progress * length)} of ${formatTime(length)}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className={`relative w-full cursor-pointer touch-none select-none ${heightClass}`}
    >
      <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--fg)_22%,transparent)]" style={layer} />
      <div className="absolute inset-0 bg-brand" style={{ ...layer, clipPath: clip, WebkitClipPath: clip }} />
      <div aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-fg" style={{ left: `${pct}%` }} />
    </div>
  )
}
