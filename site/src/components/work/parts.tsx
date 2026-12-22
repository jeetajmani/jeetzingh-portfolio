import Image from 'next/image'
import type { Track } from '@/sanity/queries'
import { sanityLoader } from '@/lib/sanityImage'
import { fitCqi, textEm } from '@/lib/fitText'

// Pieces shared by the Work page player and the homepage's latest records.

// Order the role tags and filters the same way as the checkboxes in /admin.
export const ROLE_ORDER = ['Production', 'Recording', 'Mixing', 'Mastering', 'Vocal tuning', 'Vocal editing', 'Artwork']

/**
 * Font size for a track title: as big as `max` allows, but small enough that its longest word fits on one line of
 * the container (a container query unit), so titles only ever wrap between words, never inside one.
 */
export function titleSize(title: string, max = 'clamp(3rem, 7vw, 6rem)', min = '1.5rem') {
  const longest = Math.max(...title.split(/\s+/).map(textEm))
  return `max(${min}, min(${max}, ${fitCqi(longest)}cqi))`
}

export function Cover({ track, size, sizes, priority }: { track: Track; size: number; sizes: string; priority?: boolean }) {
  if (!track.coverUrl) return <div className="aspect-square w-full bg-surface" />
  return (
    <Image
      loader={sanityLoader}
      src={track.coverUrl}
      alt={`${track.title} cover art`}
      width={size}
      height={size}
      sizes={sizes}
      priority={priority}
      placeholder={track.coverLqip ? 'blur' : 'empty'}
      blurDataURL={track.coverLqip ?? undefined}
      className="block aspect-square w-full object-cover"
    />
  )
}

/** Three bouncing bars next to the track that's playing. */
export function Equalizer({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className={`eq ${active ? 'eq--on' : ''}`}>
      <span />
      <span />
      <span />
    </span>
  )
}

/** "Olivia Hahn · 2026 · Pop" */
export function trackMeta(track: Track) {
  return [track.artist, track.releaseDate?.slice(0, 4), track.genre].filter(Boolean).join(' · ')
}

export function streamingLinks(track: Track) {
  return [
    track.spotifyUrl && { href: track.spotifyUrl, label: 'Spotify' },
    track.appleMusicUrl && { href: track.appleMusicUrl, label: 'Apple Music' },
    track.youtubeUrl && { href: track.youtubeUrl, label: 'YouTube' },
  ].filter(Boolean) as { href: string; label: string }[]
}
