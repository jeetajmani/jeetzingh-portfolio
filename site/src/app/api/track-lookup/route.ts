import { NextResponse, type NextRequest } from 'next/server'

// Used by the "Fill in" panel in /admin: searches Spotify and YouTube for a track. Runs on the server because both
// need secret keys (SPOTIFY_CLIENT_ID + SPOTIFY_CLIENT_SECRET, YOUTUBE_API_KEY). Without a service's keys, it
// answers `enabled: false` for that service and the panel offers a search link instead.
// Apple Music needs no key and is searched from the browser.

export type LookupCandidate = {
  url: string
  title: string
  artist: string
  /** Album name or YouTube channel. */
  extra?: string
  image?: string
  releaseDate?: string
}
export type LookupSource = { enabled: boolean; error?: string; candidates: LookupCandidate[] }
export type LookupResponse = { spotify: LookupSource; youtube: LookupSource }

let spotifyToken: { value: string; expires: number } | null = null

async function getSpotifyToken() {
  const id = process.env.SPOTIFY_CLIENT_ID
  const secret = process.env.SPOTIFY_CLIENT_SECRET
  if (!id || !secret) return null
  if (spotifyToken && spotifyToken.expires > Date.now() + 60_000) return spotifyToken.value
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Spotify sign-in failed (${res.status}). Check the Spotify keys.`)
  const data = (await res.json()) as { access_token: string; expires_in: number }
  spotifyToken = { value: data.access_token, expires: Date.now() + data.expires_in * 1000 }
  return spotifyToken.value
}

type SpotifyTrack = {
  name: string
  external_urls: { spotify: string }
  artists: { name: string }[]
  album: { name: string; release_date: string; release_date_precision: string; images: { url: string; width: number }[] }
}

async function searchSpotify(title: string, artist: string): Promise<LookupSource> {
  const token = await getSpotifyToken()
  if (!token) return { enabled: false, candidates: [] }
  const run = async (q: string) => {
    const url = `https://api.spotify.com/v1/search?type=track&limit=8&q=${encodeURIComponent(q)}`
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
    if (!res.ok) {
      // Spotify explains refusals in the body, e.g. that the app owner needs Premium.
      const reason = (await res.text()).trim().slice(0, 200)
      throw new Error(`Spotify search failed (${res.status})${reason && !reason.startsWith('<') ? `: ${reason}` : ''}`)
    }
    const data = (await res.json()) as { tracks: { items: SpotifyTrack[] } }
    return data.tracks.items
  }
  // Field search first; titles with symbols ("Wi$hlist") can miss it, so fall back to a plain search.
  let items = await run(`track:${title} artist:${artist}`)
  if (!items.length) items = await run(`${title} ${artist}`)
  return {
    enabled: true,
    candidates: items.map((t) => ({
      url: t.external_urls.spotify,
      title: t.name,
      artist: t.artists.map((a) => a.name).join(', '),
      extra: t.album.name,
      image: [...t.album.images].sort((a, b) => a.width - b.width).find((i) => i.width >= 64)?.url,
      releaseDate: t.album.release_date_precision === 'day' ? t.album.release_date : undefined,
    })),
  }
}

function decodeEntities(text: string) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

async function searchYouTube(title: string, artist: string): Promise<LookupSource> {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) return { enabled: false, candidates: [] }
  const url =
    'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=8' +
    `&q=${encodeURIComponent(`${artist} ${title}`)}&key=${key}`
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`YouTube search failed (${res.status})`)
  const data = (await res.json()) as {
    items: { id: { videoId: string }; snippet: { title: string; channelTitle: string; thumbnails: { default?: { url: string } } } }[]
  }
  return {
    enabled: true,
    candidates: data.items.map((v) => ({
      url: `https://www.youtube.com/watch?v=${v.id.videoId}`,
      title: decodeEntities(v.snippet.title),
      // "Artist - Topic" channels are the official audio uploads; the channel name counts towards the artist match.
      artist: v.snippet.channelTitle.replace(/\s*-\s*Topic$/, ''),
      extra: v.snippet.channelTitle,
      image: v.snippet.thumbnails.default?.url,
    })),
  }
}

async function settle(run: () => Promise<LookupSource>): Promise<LookupSource> {
  try {
    return await run()
  } catch (e) {
    return { enabled: true, error: e instanceof Error ? e.message : 'Search failed', candidates: [] }
  }
}

export async function GET(req: NextRequest) {
  const title = req.nextUrl.searchParams.get('title')?.trim().slice(0, 200) ?? ''
  const artist = req.nextUrl.searchParams.get('artist')?.trim().slice(0, 200) ?? ''
  if (!title || !artist) return NextResponse.json({ error: 'title and artist are required' }, { status: 400 })

  // ?only=youtube skips Spotify (the playlist import already has the Spotify link).
  const only = req.nextUrl.searchParams.get('only')
  const skipped: LookupSource = { enabled: false, candidates: [] }
  const [spotify, youtube] = await Promise.all([
    only === 'youtube' ? skipped : settle(() => searchSpotify(title, artist)),
    settle(() => searchYouTube(title, artist)),
  ])
  return NextResponse.json({ spotify, youtube } satisfies LookupResponse, { headers: { 'Cache-Control': 'no-store' } })
}
