'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Track } from '@/sanity/queries'
import { useClipPlayer } from './useClipPlayer'

type ClipPlayer = ReturnType<typeof useClipPlayer>
type Playback = Omit<ClipPlayer, 'audioRef' | 'audioProps' | 'clipPeaks' | 'elapsed'> & {
  /** Every record on the site, in the Work page's order (without waveforms). */
  tracks: Track[]
  pause: () => void
  /** Limit next/previous/auto-advance to these tracks (the Work page's filter). null = every track. */
  setQueueIds: (ids: string[] | null) => void
}

const PlaybackContext = createContext<Playback | null>(null)
// Separate because it changes every frame: only the parts that draw a playhead subscribe to it.
const ElapsedContext = createContext(0)

/**
 * The site's one audio player. It lives in the layout, so the record keeps spinning from page to page, and the
 * turntable, the homepage cards and the Work page all control the same clip and can never play over each other.
 */
export function PlaybackProvider({ tracks, children }: { tracks: Track[]; children: ReactNode }) {
  const [queueIds, setQueueIds] = useState<string[] | null>(null)
  const queue = useMemo(() => (queueIds ? tracks.filter((t) => queueIds.includes(t._id)) : tracks), [tracks, queueIds])
  const { audioRef, audioProps, current, playing, loading, elapsed, length, playTrack, toggle, toggleTrack, step, previous, seek } =
    useClipPlayer({ tracks, queue })

  const value = useMemo<Playback>(
    () => ({
      tracks, current, playing, loading, length, playTrack, toggle, toggleTrack, step, previous, seek, setQueueIds,
      pause: () => audioRef.current?.pause(),
    }),
    [audioRef, tracks, current, playing, loading, length, playTrack, toggle, toggleTrack, step, previous, seek]
  )

  return (
    <PlaybackContext.Provider value={value}>
      <audio ref={audioRef} {...audioProps} />
      <ElapsedContext.Provider value={elapsed}>{children}</ElapsedContext.Provider>
    </PlaybackContext.Provider>
  )
}

export function usePlayback() {
  const playback = useContext(PlaybackContext)
  if (!playback) throw new Error('usePlayback must be used inside PlaybackProvider')
  return playback
}

/** Seconds into the current clip, updated every frame while it plays. */
export const useElapsed = () => useContext(ElapsedContext)
