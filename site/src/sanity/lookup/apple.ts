import type { LookupCandidate } from '@/app/api/track-lookup/route'
import { matchScore, normalize } from '@/lib/trackMatch'

export type AppleCandidate = LookupCandidate & { genre?: string; artwork: string }

/** Results below this are a different song (e.g. same title, other artist) and aren't shown at all. */
const PLAUSIBLE = 50

type AppleResult = {
  wrapperType?: string
  trackName: string
  artistName: string
  artistId?: number
  collectionName?: string
  trackViewUrl: string
  artworkUrl100: string
  releaseDate?: string
  primaryGenreName?: string
}

// Apple's free iTunes API, called from the browser (no key). The Apple Music artwork finder site uses the paid
// Apple Music API instead, whose search is complete; this one leaves some songs out, hence the fallbacks below.
async function itunes(path: string): Promise<AppleResult[]> {
  const res = await fetch(`https://itunes.apple.com/${path}&country=us`)
  if (!res.ok) throw new Error(`Apple Music search failed (${res.status})`)
  return ((await res.json()) as { results: AppleResult[] }).results
}

function toCandidate(r: AppleResult): AppleCandidate {
  const link = new URL(r.trackViewUrl)
  link.searchParams.delete('uo')
  return {
    url: link.toString(),
    title: r.trackName,
    artist: r.artistName,
    extra: r.collectionName,
    image: r.artworkUrl100.replace('100x100bb', '200x200bb'),
    artwork: r.artworkUrl100.replace('100x100bb', '3000x3000bb'),
    releaseDate: r.releaseDate?.slice(0, 10),
    genre: r.primaryGenreName,
  }
}

/** The song an Apple Music link points at (music.apple.com/…/album/…?i=<song id>, or …/song/…/<id>). */
export async function lookupAppleLink(link: string): Promise<AppleCandidate | null> {
  const id = /[?&]i=(\d+)/.exec(link)?.[1] ?? /\/song\/[^/?]+\/(\d+)/.exec(link)?.[1]
  if (!id) return null
  const song = (await itunes(`lookup?id=${id}`)).find((r) => r.wrapperType === 'track')
  return song ? toCandidate(song) : null
}

/**
 * Plausible Apple Music matches for a title and artist; empty if the song isn't on Apple Music.
 * The song search leaves some songs out entirely (it finds 14 of FromYoursAbani's 28), so when it comes up empty,
 * this finds the artist and checks their whole catalogue.
 */
export async function searchApple(title: string, artist: string): Promise<AppleCandidate[]> {
  const plausible = (rs: AppleResult[]) =>
    rs.filter(
      (r) =>
        r.trackName &&
        matchScore({ title, artist }, { title: r.trackName, artist: r.artistName, extra: r.collectionName }) >= PLAUSIBLE
    )
  const term = encodeURIComponent(`${artist} ${title}`)

  // Song search. It's sometimes empty on the first try, so ask twice.
  let results = plausible(await itunes(`search?entity=song&limit=15&term=${term}`))
  if (!results.length) results = plausible(await itunes(`search?entity=song&limit=15&term=${term}`))

  // The main artist's whole catalogue. Several profiles can share a name (e.g. Aye1ne), so check each exact match.
  if (!results.length) {
    const mainArtist = artist.split(/\s*(?:&|,| x | feat\.?| ft\.?)\s*/i)[0]
    const profiles = (await itunes(`search?entity=musicArtist&limit=10&term=${encodeURIComponent(mainArtist)}`))
      .filter((a) => a.artistId && normalize(a.artistName) === normalize(mainArtist))
      .slice(0, 5)
    for (const profile of profiles) {
      results = results.concat(plausible(await itunes(`lookup?id=${profile.artistId}&entity=song&limit=200`)))
    }
  }

  const seen = new Set<string>()
  return results.filter((r) => !seen.has(r.trackViewUrl) && !!seen.add(r.trackViewUrl)).map(toCandidate)
}
