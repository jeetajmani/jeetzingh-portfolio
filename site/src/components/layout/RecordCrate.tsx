'use client'

import { Cover, Equalizer } from '@/components/work/parts'
import { usePlayback } from '@/components/work/PlaybackProvider'

/** The records to choose from, opened from the turntable. Each sleeve lets its record peek out on hover or while it's on. */
export default function RecordCrate({ id }: { id: string }) {
  const { tracks, current, playing, toggleTrack } = usePlayback()
  return (
    <div
      id={id}
      role="group"
      aria-label="Pick a record"
      className="absolute right-0 bottom-full mb-4 flex scheme-dark max-h-[min(440px,calc(100dvh-11rem))] w-[min(340px,calc(100vw-2rem))] flex-col bg-[#161616] text-white shadow-[8px_8px_0_var(--color-brand)] ring-1 ring-white/15 md:max-h-[min(440px,calc(100dvh-20rem))]"
    >
      <p className="border-b border-white/15 px-4 py-3 text-xl font-black uppercase" style={{ fontStretch: '72%' }}>
        Pick a record
      </p>
      <ul className="grid grid-cols-2 gap-x-7 gap-y-5 overflow-y-auto overscroll-contain p-4 pr-8">
        {tracks.map((track) => {
          const isCurrent = track._id === current?._id
          const isPlaying = isCurrent && playing
          return (
            <li key={track._id} className="min-w-0">
              <button
                type="button"
                onClick={() => toggleTrack(track)}
                aria-current={isCurrent ? 'true' : undefined}
                aria-label={`${isPlaying ? 'Pause' : 'Play'} ${track.title} by ${track.artist}`}
                className="crate-record block w-full cursor-pointer text-left"
              >
                <span className="relative block">
                  <span aria-hidden="true" className="crate-disc">
                    <span className="vinyl">
                      <span className="vinyl-disc" />
                    </span>
                  </span>
                  <span className="relative block">
                    <Cover track={track} size={140} sizes="140px" />
                  </span>
                </span>
                <span className="mt-2 flex items-center gap-2">
                  <span className={`truncate text-sm font-bold ${isCurrent ? 'text-brand' : ''}`}>{track.title}</span>
                  {isPlaying && <Equalizer active />}
                </span>
                <span className="block truncate text-xs text-white/65">{track.artist}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
