'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { preconnect } from 'react-dom'
import { LoaderCircle, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import type { Track } from '@/sanity/queries'
import { formatTime } from '@/lib/clip'
import Waveform from './Waveform'
import { clipOf, clipPeaksOf } from './useClipPlayer'
import { useElapsed, usePlayback } from './PlaybackProvider'
import { Cover, Equalizer, ROLE_ORDER, streamingLinks, titleSize, trackMeta } from './parts'

export default function Player({ tracks }: { tracks: Track[] }) {
  preconnect('https://cdn.sanity.io')

  const [filter, setFilter] = useState<string>('All')
  const roles = useMemo(() => {
    const present = new Set(tracks.flatMap((t) => t.roles ?? []))
    return ROLE_ORDER.filter((r) => present.has(r))
  }, [tracks])
  const visible = useMemo(
    () => (filter === 'All' ? tracks : tracks.filter((t) => t.roles?.includes(filter))),
    [tracks, filter]
  )
  const { current: onDeck, playing, loading, length, playTrack, toggle, step, previous, seek, setQueueIds } = usePlayback()
  const elapsed = useElapsed()
  // The page's own copy of the track, which includes its waveform.
  const current = tracks.find((t) => t._id === onDeck?._id) ?? tracks[0]
  const clipPeaks = useMemo(() => (current ? clipPeaksOf(current) : []), [current])

  // While this page is open, next and auto-advance stay within the chosen filter.
  useEffect(() => {
    setQueueIds(visible.map((t) => t._id))
    return () => setQueueIds(null)
  }, [visible, setQueueIds])

  // The queue scrolls inside itself, showing 5½ songs: the half-cut sixth row shows there's more to play.
  // Its height is measured from the rows (they can grow when role tags wrap).
  const QUEUE_ROWS = 5
  const listRef = useRef<HTMLOListElement>(null)
  const [queueHeight, setQueueHeight] = useState<number>()
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const rows = list.children
      if (rows.length <= QUEUE_ROWS) {
        setQueueHeight(undefined)
      } else {
        const peek = rows[QUEUE_ROWS] as HTMLElement // the sixth row, shown half
        setQueueHeight(peek.offsetTop + peek.offsetHeight / 2 + list.clientTop) // + the top border
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [visible])

  // Keep the playing song in view inside the queue (only the queue scrolls, never the page).
  useEffect(() => {
    const list = listRef.current
    const row = list?.querySelector<HTMLElement>('[aria-current="true"]')?.parentElement
    if (!list || !row) return
    if (row.offsetTop < list.scrollTop) list.scrollTo({ top: row.offsetTop, behavior: 'smooth' })
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTo({ top: row.offsetTop + row.offsetHeight - list.clientHeight, behavior: 'smooth' })
  }, [current?._id])

  // Space always plays/pauses on this page, whatever has focus (a button clicked earlier, like Next, would otherwise
  // be pressed again by space), except while typing in a field. Arrows seek when nothing in particular has focus;
  // the waveform handles its own arrows, and elsewhere they keep their normal job.
  useEffect(() => {
    const typing = (el: HTMLElement) => el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || typing(target)) return
      if (e.key === ' ') {
        e.preventDefault()
        if (!e.repeat) toggle()
        return
      }
      if (target !== document.body) return
      if (e.key === 'ArrowRight') seek(Math.min(1, (elapsed + 5) / length))
      else if (e.key === 'ArrowLeft') seek(Math.max(0, (elapsed - 5) / length))
      else return
      e.preventDefault()
    }
    // Buttons fire their click when space is released, so block that too.
    const onKeyUp = (e: globalThis.KeyboardEvent) => {
      if (e.key === ' ' && !typing(e.target as HTMLElement)) e.preventDefault()
    }
    // Capture phase: runs before the focused element sees the key.
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
    }
  }, [toggle, seek, elapsed, length])

  if (!current) {
    return (
      <div className="container mx-auto px-4 py-24 md:px-8">
        <p className="text-lg text-subtle">New tracks are on the way.</p>
      </div>
    )
  }

  const streaming = streamingLinks(current)

  return (
    <>
      {/* Now playing */}
      <section aria-label="Now playing" className="border-b border-line">
        <div className="container mx-auto grid items-center gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-14">
          <div className="w-full max-w-[420px] pr-4 pb-4 lg:pr-0 lg:pb-0">
            <div className="shadow-[16px_16px_0_var(--color-brand)]">
              <Cover key={current._id} track={current} size={840} sizes="(max-width: 1024px) 100vw, 420px" priority />
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <div className="@container flex flex-col gap-2">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">
                {trackMeta(current)}
              </p>
              <h2
                className="optical-left font-black uppercase leading-[0.9] wrap-break-word"
                style={{ fontStretch: '70%', fontSize: titleSize(current.title) }}
              >
                {current.title}
              </h2>
            </div>

            <ul className="flex flex-wrap gap-2" aria-label="My contributions">
              {current.roles?.map((role) => (
                <li key={role} className="border border-line px-3 py-1.5 text-sm font-medium">
                  {role}
                </li>
              ))}
            </ul>

            <Waveform peaks={clipPeaks} progress={length ? elapsed / length : 0} length={length} onSeek={seek} />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={previous}
                  aria-label="Previous"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center text-fg transition-colors hover:text-brand-text"
                >
                  <SkipBack size={22} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={loading && !playing ? 'Loading' : playing ? 'Pause' : 'Play'}
                  className="inline-flex h-14 w-14 cursor-pointer items-center justify-center bg-brand text-brand-ink transition-opacity hover:opacity-85"
                >
                  {loading && !playing ? (
                    <LoaderCircle size={24} aria-hidden="true" className="animate-spin" />
                  ) : playing ? (
                    <Pause size={24} aria-hidden="true" />
                  ) : (
                    <Play size={24} aria-hidden="true" className="ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center text-fg transition-colors hover:text-brand-text"
                >
                  <SkipForward size={22} aria-hidden="true" />
                </button>
              </div>
              <p className="text-sm tabular-nums text-subtle" aria-live="off">
                {`${formatTime(elapsed)} / ${formatTime(length)}`}
                <span className="ml-3 uppercase tracking-[0.12em]">Preview</span>
              </p>
              {streaming.length > 0 && (
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm md:ml-auto">
                  <span className="text-subtle">Full song:</span>
                  {streaming.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative font-semibold underline decoration-brand decoration-2 underline-offset-4 after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-[''] hover:text-brand-text"
                    >
                      {s.label}
                    </a>
                  ))}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Queue */}
      <section aria-label="Queue">
        <div className="container mx-auto px-4 py-14 md:px-8 md:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <h2
              className="optical-left font-black uppercase leading-[0.86] text-[clamp(2.75rem,6vw,5rem)]"
              style={{ fontStretch: '68%' }}
            >
              Queue
            </h2>
            {roles.length > 1 && (
              <div role="group" aria-label="Filter by what I did" className="flex flex-wrap gap-2">
                {['All', ...roles].map((role) => (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={filter === role}
                    onClick={() => setFilter(role)}
                    className={`min-h-11 cursor-pointer border px-4 text-sm font-semibold transition-colors ${
                      filter === role ? 'border-fg bg-fg text-bg' : 'border-line text-fg hover:border-fg'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            )}
          </div>

          <ol
            ref={listRef}
            style={{ maxHeight: queueHeight }}
            className="relative overflow-y-auto overscroll-contain border-t border-line"
          >
            {visible.map((track, i) => {
              const isCurrent = track._id === current._id
              const { start, end } = clipOf(track)
              return (
                <li key={track._id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => (isCurrent ? toggle() : void playTrack(track))}
                    aria-current={isCurrent ? 'true' : undefined}
                    aria-label={`${isCurrent && playing ? 'Pause' : 'Play'} ${track.title} by ${track.artist}`}
                    className={`group grid w-full cursor-pointer grid-cols-[2rem_3.5rem_minmax(0,1fr)_auto] items-center gap-4 py-3 text-left transition-colors md:grid-cols-[2rem_3.5rem_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:px-3 ${
                      isCurrent ? 'bg-surface' : 'hover:bg-surface'
                    }`}
                  >
                    <span className="flex justify-center text-sm tabular-nums text-subtle">
                      {isCurrent && playing ? <Equalizer active /> : <span className="group-hover:hidden">{i + 1}</span>}
                      {!(isCurrent && playing) && <Play size={16} aria-hidden="true" className="hidden text-fg group-hover:block" />}
                    </span>
                    <span className="block w-14">
                      <Cover track={track} size={56} sizes="56px" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className={`truncate text-lg font-bold ${isCurrent ? 'text-brand-text' : ''}`}>{track.title}</span>
                      <span className="truncate text-sm text-subtle">{track.artist}</span>
                    </span>
                    <span className="hidden flex-wrap gap-1.5 md:flex">
                      {track.roles?.map((role) => (
                        <span key={role} className="border border-line px-2 py-0.5 text-xs font-medium text-subtle">
                          {role}
                        </span>
                      ))}
                    </span>
                    <span className="text-sm tabular-nums text-subtle">{formatTime(end - start)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          {visible.length === 0 && <p className="py-8 text-subtle">No tracks with that tag yet.</p>}
        </div>
      </section>
    </>
  )
}
