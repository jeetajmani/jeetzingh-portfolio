import { NextResponse, type NextRequest } from 'next/server'
import { readSpotifyEmbed, spotifyId } from '@/lib/spotifyEmbed'

// Used by the Import tab in /admin: lists the songs in a public Spotify playlist. Reads Spotify's embed page (the
// player sites use to show a playlist), which needs no keys. It isn't an official API, so if Spotify changes that
// page this route answers with an error and the Import tab says so.

export type PlaylistTrack = { id: string; url: string; title: string; artists: string[]; durationMs: number }
export type PlaylistResponse = { name: string; tracks: PlaylistTrack[] }

type EmbedTrack = { uri?: string; title?: string; subtitle?: string; duration?: number; entityType?: string }

export async function GET(req: NextRequest) {
  const input = req.nextUrl.searchParams.get('url') ?? ''
  const id = spotifyId('playlist', input)
  if (!id) return NextResponse.json({ error: 'That doesn’t look like a Spotify playlist link.' }, { status: 400 })

  try {
    const entity = (await readSpotifyEmbed('playlist', id)) as { name?: string; trackList?: EmbedTrack[] }
    if (!entity.trackList) throw new Error('Spotify’s page changed and the playlist couldn’t be read')

    const tracks: PlaylistTrack[] = entity.trackList
      .filter((t) => t.uri?.startsWith('spotify:track:') && t.title)
      .map((t) => {
        const trackId = t.uri!.split(':')[2]
        return {
          id: trackId,
          url: `https://open.spotify.com/track/${trackId}`,
          title: t.title!,
          artists: (t.subtitle ?? '').split(',').map((a) => a.trim()).filter(Boolean),
          durationMs: t.duration ?? 0,
        }
      })
    return NextResponse.json({ name: entity.name ?? 'Playlist', tracks } satisfies PlaylistResponse, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Couldn’t read the playlist' }, { status: 502 })
  }
}
