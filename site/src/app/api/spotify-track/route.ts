import { NextResponse, type NextRequest } from 'next/server'
import { fullSizeCover, readSpotifyEmbed, spotifyId } from '@/lib/spotifyEmbed'

// Used by /admin: release date and cover of one Spotify track, for songs Apple Music doesn't have. No keys needed.

export type SpotifyTrackDetails = {
  id: string
  title: string
  artists: string[]
  releaseDate?: string
  /** 640px cover. */
  image?: string
  /** The cover as uploaded to Spotify (often 2000px). Fall back to `image` if it doesn't load. */
  imageFull?: string
}

type Entity = {
  title?: string
  name?: string
  artists?: { name: string }[]
  releaseDate?: { isoString?: string }
  visualIdentity?: { image?: { url: string; maxWidth: number }[] }
}

export async function GET(req: NextRequest) {
  const id = spotifyId('track', req.nextUrl.searchParams.get('url') ?? '')
  if (!id) return NextResponse.json({ error: 'That doesn’t look like a Spotify track link.' }, { status: 400 })
  try {
    const e = (await readSpotifyEmbed('track', id)) as Entity
    const image = [...(e.visualIdentity?.image ?? [])].sort((a, b) => b.maxWidth - a.maxWidth)[0]?.url
    return NextResponse.json(
      {
        id,
        title: e.title ?? e.name ?? '',
        artists: (e.artists ?? []).map((a) => a.name),
        releaseDate: e.releaseDate?.isoString?.slice(0, 10),
        image,
        imageFull: image ? fullSizeCover(image) : undefined,
      } satisfies SpotifyTrackDetails,
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Couldn’t read the track' }, { status: 502 })
  }
}
