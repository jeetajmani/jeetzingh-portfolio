'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type AudioHTMLAttributes, type RefObject } from 'react'
import type { Track } from '@/sanity/queries'
import { clipWindow } from '@/lib/clip'
import { slicePeaks, stretchPeaks } from '@/lib/waveform'

const FADE_IN = 0.4
const FADE_OUT = 0.8

export function clipOf(track: Track) {
  return clipWindow(track.clipStart, track.clipLength, track.duration)
}

/**
 * The clip's bytes in the file, or null when it can't be worked out safely. MP3 frames are self-contained, so
 * a slice of the file plays on its own; the byte rate comes from the size and the duration measured in /admin.
 * Other formats (AAC/M4A) keep their index elsewhere in the file and can't be sliced.
 */
function clipBytes(track: Track): [number, number] | null {
  if (track.audioMime !== 'audio/mpeg' || !track.duration || !track.audioSize) return null
  const { start, end } = clipOf(track)
  const head = track.dataStart ?? 0
  const perSecond = (track.audioSize - head) / track.duration
  return [head + Math.floor(start * perSecond), Math.min(track.audioSize - 1, head + Math.ceil(end * perSecond))]
}

/** The clip's own waveform, stretched so loud masters still show their rhythm. */
export function clipPeaksOf(track: Track) {
  if (!track.peaks || !track.duration) return []
  const { start, end } = clipOf(track)
  return stretchPeaks(slicePeaks(track.peaks, track.duration, start, end))
}

/**
 * Preview-clip playback shared by the Work page player and the homepage's latest records: plays each track's
 * clip (downloading only the clip's bytes when it can), fades in and out, moves through `queue` and shows on the
 * lock screen. Render an <audio ref={audioRef} {...audioProps} /> once.
 * With `autoAdvance: false` a clip stops at its end (and resets to idle) instead of playing the next one.
 */
export function useClipPlayer({
  tracks,
  queue,
  initialId,
  autoAdvance = true,
}: {
  tracks: Track[]
  queue: Track[]
  initialId?: string
  autoAdvance?: boolean
}) {
  const audioRef = useRef<HTMLAudioElement>(null) as RefObject<HTMLAudioElement>
  const [currentId, setCurrentId] = useState(initialId ?? tracks[0]?._id)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  // What's in the <audio> element. `base` is the file time where the clip starts: 0 when only the clip's
  // bytes were downloaded, the clip start when streaming the whole file. Nothing downloads before the first play.
  const loaded = useRef<{ id: string; base: number } | null>(null)
  const clipCache = useRef(new Map<string, string>())
  const pending = useRef(new Map<string, Promise<string | null>>())
  const loadToken = useRef(0)

  const current = tracks.find((t) => t._id === currentId) ?? tracks[0]
  const clip = current ? clipOf(current) : { start: 0, end: 30 }
  const length = clip.end - clip.start
  const clipPeaks = useMemo(() => (current ? clipPeaksOf(current) : []), [current])

  /** Download just the clip (about 1.2 MB for 30s of a 320 kbps MP3). Resolves null if that isn't possible. */
  const fetchClip = useCallback((track: Track): Promise<string | null> => {
    const cached = clipCache.current.get(track._id)
    if (cached) return Promise.resolve(cached)
    const inFlight = pending.current.get(track._id)
    if (inFlight) return inFlight
    const range = clipBytes(track)
    if (!range) return Promise.resolve(null)
    const abort = new AbortController()
    const request = fetch(track.audioUrl, { headers: { Range: `bytes=${range[0]}-${range[1]}` }, signal: abort.signal })
      .then(async (res) => {
        // 200 means the range was ignored and the whole file is coming: stop and stream it instead.
        if (res.status !== 206) {
          abort.abort()
          return null
        }
        const url = URL.createObjectURL(new Blob([await res.arrayBuffer()], { type: 'audio/mpeg' }))
        clipCache.current.set(track._id, url)
        return url
      })
      .catch(() => null)
      .finally(() => pending.current.delete(track._id))
    pending.current.set(track._id, request)
    return request
  }, [])

  // Free the downloaded clips when leaving the page.
  useEffect(() => {
    const cache = clipCache.current
    return () => cache.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const playTrack = useCallback(
    async (track: Track) => {
      const el = audioRef.current
      if (!el) return
      setCurrentId(track._id)
      const { start, end } = clipOf(track)

      if (loaded.current?.id === track._id) {
        const base = loaded.current.base
        if (el.currentTime - base >= end - start - 0.05 || el.ended) el.currentTime = base
        void el.play().catch(() => setPlaying(false))
        return
      }

      const token = ++loadToken.current
      el.pause()
      // Stop following the old clip now: its "pause" event arrives a moment later, and until then the playhead
      // loop would show the old clip's position on the new track.
      setPlaying(false)
      setElapsed(0)
      setLoading(true)
      const clipUrl = await fetchClip(track)
      if (token !== loadToken.current) return // another track was picked while this one loaded

      if (clipUrl) {
        el.src = clipUrl
        loaded.current = { id: track._id, base: 0 }
      } else {
        // Fallback: stream the full file from the clip start (#t makes the browser fetch from there).
        el.src = `${track.audioUrl}#t=${start}`
        loaded.current = { id: track._id, base: start }
      }
      el.volume = 0
      void el.play().catch(() => {
        setPlaying(false)
        setLoading(false)
      })
    },
    [fetchClip]
  )

  const step = useCallback(
    (dir: 1 | -1, wrap = true) => {
      if (!queue.length) return
      const i = queue.findIndex((t) => t._id === current?._id)
      let next = i === -1 ? 0 : i + dir
      if (next >= queue.length) {
        if (!wrap) {
          audioRef.current?.pause()
          return
        }
        next = 0
      }
      if (next < 0) next = queue.length - 1
      void playTrack(queue[next])
    },
    [queue, current, playTrack]
  )

  // A clip reached its end: play the next one, or (without auto-advance) stop and rewind to the clip start.
  const finishClip = useCallback(() => {
    if (autoAdvance) return step(1, false)
    const el = audioRef.current
    if (!el) return
    el.pause()
    if (loaded.current) el.currentTime = loaded.current.base
    setElapsed(0)
  }, [autoAdvance, step])

  const toggle = useCallback(() => {
    const el = audioRef.current
    if (!el || !current) return
    if (playing) el.pause()
    else void playTrack(current)
  }, [playing, current, playTrack])

  /** Play or pause `track`: pauses if it's the one playing, otherwise plays it. */
  const toggleTrack = useCallback(
    (track: Track) => {
      if (track._id === current?._id) toggle()
      else void playTrack(track)
    },
    [current, toggle, playTrack]
  )

  const previous = useCallback(() => {
    const el = audioRef.current
    // Like most players: past the first few seconds, "previous" restarts the clip.
    if (el && current && loaded.current?.id === current._id && el.currentTime - loaded.current.base > 3) {
      el.currentTime = loaded.current.base
    } else step(-1)
  }, [current, step])

  const seek = useCallback(
    (fraction: number) => {
      const el = audioRef.current
      if (!el || !current) return
      const target = fraction * length
      setElapsed(target)
      if (loaded.current?.id === current._id) el.currentTime = loaded.current.base + target
    },
    [current, length]
  )

  // While playing: follow the playhead every frame, fade at the clip edges, and move on when the clip ends.
  useEffect(() => {
    if (!playing || !current) return
    const el = audioRef.current
    if (!el) return
    let frame = 0
    const tick = () => {
      // Only follow the audio once it holds this track's clip (not the previous one, still loading out).
      if (loaded.current?.id !== current._id) {
        frame = requestAnimationFrame(tick)
        return
      }
      const base = loaded.current?.base ?? 0
      if (base > 0 && el.currentTime < base - 0.25) el.currentTime = base
      const t = Math.max(0, el.currentTime - base)
      setElapsed(Math.min(t, length))
      const fade = Math.min(1, t / FADE_IN, Math.max(0, (length - t) / FADE_OUT))
      el.volume = Math.min(1, Math.max(0, fade))
      if (t >= length) {
        finishClip()
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, current, length, finishClip])

  // Once a clip is playing, fetch the next one in the background so the change-over is instant.
  useEffect(() => {
    if (!playing || !current || !autoAdvance) return
    const i = queue.findIndex((t) => t._id === current._id)
    const next = queue[i + 1]
    if (!next) return
    const timer = setTimeout(() => void fetchClip(next), 3000)
    return () => clearTimeout(timer)
  }, [playing, current, queue, fetchClip, autoAdvance])

  // Lock screen / headphone controls.
  useEffect(() => {
    if (!('mediaSession' in navigator) || !current) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.artist,
      album: 'JEETZINGH: selected work',
      artwork: current.coverUrl ? [{ src: `${current.coverUrl}?w=512&h=512&fit=crop&auto=format`, sizes: '512x512' }] : [],
    })
    navigator.mediaSession.setActionHandler('play', () => toggle())
    navigator.mediaSession.setActionHandler('pause', () => audioRef.current?.pause())
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1))
    navigator.mediaSession.setActionHandler('previoustrack', () => previous())
  }, [current, toggle, step, previous])

  // Leaving the page: clear the lock screen, so it doesn't keep showing a song with controls that do nothing.
  useEffect(() => {
    return () => {
      if (!('mediaSession' in navigator)) return
      navigator.mediaSession.metadata = null
      for (const action of ['play', 'pause', 'nexttrack', 'previoustrack'] as const) {
        navigator.mediaSession.setActionHandler(action, null)
      }
    }
  }, [])

  const audioProps: AudioHTMLAttributes<HTMLAudioElement> = {
    preload: 'none',
    onPlaying: () => {
      setPlaying(true)
      setLoading(false)
    },
    onPause: () => setPlaying(false),
    onWaiting: () => setLoading(true),
    onEnded: finishClip,
    onLoadedMetadata: (e) => {
      const el = e.currentTarget
      const base = loaded.current?.base ?? 0
      if (base > 0 && el.currentTime < base - 0.25) el.currentTime = base
    },
  }

  return {
    audioRef,
    audioProps,
    current,
    playing,
    loading,
    elapsed,
    length,
    clipPeaks,
    playTrack,
    toggle,
    toggleTrack,
    step,
    previous,
    seek,
  }
}
