'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, LoaderCircle, Pause, Play } from 'lucide-react'
import type { Track } from '@/sanity/queries'
import { formatTime } from '@/lib/clip'
import SectionHeading from '@/components/sections/SectionHeading'
import Waveform from '@/components/work/Waveform'
import { clipOf, clipPeaksOf } from '@/components/work/useClipPlayer'
import { useElapsed, usePlayback } from '@/components/work/PlaybackProvider'
import { Cover, streamingLinks, titleSize, trackMeta } from '@/components/work/parts'

// Homepage: the three newest releases as cards, each playing its preview clip right here, on the
// site's shared player: the turntable in the corner follows along and carries on with the next record.
export default function LatestRecords({ tracks }: { tracks: Track[] }) {
  const { current, playing, loading, length, seek, playTrack, toggleTrack } = usePlayback()
  const elapsed = useElapsed()
  // Kept between renders: the waveform is redrawn whenever it's given a new array.
  const peaks = useMemo(() => tracks.map(clipPeaksOf), [tracks])
  if (!tracks.length) return null

  return (
    <section aria-labelledby="latest-records" className="border-b border-line">
      <div className="container mx-auto px-4 py-20 md:px-8 md:py-28">
        <SectionHeading title="Latest releases" />

        <ul id="latest-records" className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track, i) => {
            const isCurrent = track._id === current?._id
            // Highlighted once it's been played, not just for being first in line.
            const isActive = isCurrent && (playing || loading || elapsed > 0)
            const isPlaying = isCurrent && playing
            const isLoading = isCurrent && loading && !playing
            const clipLength = (() => {
              const { start, end } = clipOf(track)
              return end - start
            })()
            const links = streamingLinks(track)
            return (
              <li key={track._id} className="flex min-w-0 flex-col gap-5">
                <button
                  type="button"
                  onClick={() => toggleTrack(track)}
                  aria-label={`${isPlaying ? 'Pause' : 'Play'} ${track.title} by ${track.artist}`}
                  className={`group relative block cursor-pointer transition-shadow duration-300 ${
                    isActive ? 'shadow-[12px_12px_0_var(--color-brand)]' : 'hover:shadow-[12px_12px_0_var(--color-brand)]'
                  }`}
                >
                  <Cover track={track} size={720} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" priority={i === 0} />
                  <span className="absolute bottom-4 left-4 inline-flex h-14 w-14 items-center justify-center bg-brand text-brand-ink transition-transform group-hover:scale-105">
                    {isLoading ? (
                      <LoaderCircle size={24} aria-hidden="true" className="animate-spin" />
                    ) : isPlaying ? (
                      <Pause size={24} aria-hidden="true" />
                    ) : (
                      <Play size={24} aria-hidden="true" className="ml-0.5" />
                    )}
                  </span>
                </button>

                <div className="@container flex flex-col gap-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">{trackMeta(track)}</p>
                  <h3
                    className={`optical-left font-black uppercase leading-[0.9] wrap-break-word ${isActive ? 'text-brand-text' : ''}`}
                    style={{ fontStretch: '70%', fontSize: titleSize(track.title, 'clamp(2.25rem, 3.4vw, 3.25rem)') }}
                  >
                    {track.title}
                  </h3>
                </div>

                {track.roles?.length ? (
                  <ul className="flex flex-wrap gap-2" aria-label="My contributions">
                    {track.roles.map((role) => (
                      <li key={role} className="border border-line px-2.5 py-1 text-xs font-medium">
                        {role}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="flex flex-col gap-2">
                  <Waveform
                    peaks={peaks[i]}
                    progress={isCurrent && length ? elapsed / length : 0}
                    length={clipLength}
                    onSeek={(f) => (isCurrent ? seek(f) : void playTrack(track))}
                    heightClass="h-12"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
                    <span className="tabular-nums text-subtle">
                      {isActive ? `${formatTime(elapsed)} / ${formatTime(length)}` : formatTime(clipLength)}
                      <span className="ml-2 text-xs uppercase tracking-[0.12em]">Preview</span>
                    </span>
                    {links.length > 0 && (
                      <span className="flex flex-wrap gap-x-3">
                        {links.map((l) => (
                          <a
                            key={l.label}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative font-semibold underline decoration-brand decoration-2 underline-offset-4 after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-[''] hover:text-brand-text"
                          >
                            {l.label}
                          </a>
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <Link
          href="/mywork"
          className="group mt-14 inline-flex min-h-[52px] items-center gap-2.5 border-2 border-fg px-6 font-semibold transition-colors hover:bg-fg hover:text-bg"
        >
          Hear more records
          <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  )
}
