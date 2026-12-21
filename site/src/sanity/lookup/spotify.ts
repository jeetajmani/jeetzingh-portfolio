import type { SpotifyTrackDetails } from '@/app/api/spotify-track/route'

/** Release date and cover of a Spotify track (through the site's server, no keys). Null if it can't be read. */
export async function getSpotifyDetails(link: string): Promise<SpotifyTrackDetails | null> {
  try {
    const res = await fetch(`/api/spotify-track?url=${encodeURIComponent(link)}`)
    return res.ok ? ((await res.json()) as SpotifyTrackDetails) : null
  } catch {
    return null
  }
}

/** The first of `urls` that downloads, as an image. Spotify's full-size cover is tried before its 640px copy. */
export async function downloadFirst(urls: (string | undefined)[]): Promise<Blob | null> {
  for (const url of urls) {
    if (!url) continue
    try {
      const res = await fetch(url)
      if (res.ok) return await res.blob()
    } catch {
      // try the next one
    }
  }
  return null
}
