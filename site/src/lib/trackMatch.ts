// Matching a track (title + artist typed in /admin) against search results from Apple Music, Spotify and YouTube.
// Search results often include remixes, sped-up versions and same-title songs by other artists, so each candidate
// gets a score and only a convincing best match is preselected for Jeet to confirm.

/** Lowercase, no accents, "$" → "s", no punctuation. Keeps "feat." credits: "Wi$hlist (feat. X)" → "wishlist feat x". */
function simplify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\$/g, 's')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Like simplify, without "feat." credits: "Wi$hlist (feat. X)" → "wishlist". */
export function normalize(text: string): string {
  return simplify(
    text.replace(/[([]\s*(feat|ft|with|prod)\.?\s[^)\]]*[)\]]/gi, ' ').replace(/\s(feat|ft)\.?\s.*$/gi, ' ')
  )
}

/** Words that mark a different version of the song. Only a problem when the typed title doesn't have them. */
const VERSION_WORDS = ['remix', 'sped up', 'slowed', 'reverb', 'instrumental', 'acapella', 'a cappella', 'live', 'karaoke', 'cover', 'nightcore', 'edit', 'version', 'lyrics', 'lyric video', '8d']

function words(text: string) {
  return new Set(normalize(text).split(' ').filter(Boolean))
}

/** Share of `wanted`'s words found in `found`, 0–1. */
function overlap(wanted: string, found: string) {
  const w = words(wanted)
  if (!w.size) return 0
  const f = words(found)
  let hit = 0
  for (const word of w) if (f.has(word)) hit++
  return hit / w.size
}

/**
 * How well a search result matches the track, 0–100. An exact title and artist match scores 100;
 * a remix or sped-up version of the right song drops well below the original.
 */
export function matchScore(
  wanted: { title: string; artist: string },
  found: { title: string; artist: string; extra?: string }
): number {
  const wt = normalize(wanted.title)
  const ft = normalize(found.title)
  const titleScore = ft === wt ? 1 : ft.includes(wt) ? 0.85 : overlap(wanted.title, found.title) * 0.7
  // Artist: any of the typed artists ("A & B", "A, B") showing up counts.
  // Featured artists are often credited in the title, so look there too.
  const typedArtists = wanted.artist.split(/\s*(?:&|,| x | and |feat\.?|ft\.?)\s*/i).map(simplify).filter(Boolean)
  const foundArtist = ` ${simplify(`${found.artist} ${found.title}`)} `
  const artistHits = typedArtists.filter((a) => foundArtist.includes(` ${a} `)).length
  const artistScore = typedArtists.length ? artistHits / typedArtists.length : 0
  let score = titleScore * 60 + artistScore * 40
  // Same title by somebody else is a different song.
  if (artistScore === 0) score = Math.min(score, 40)
  // Whole words only, so "live" doesn't match "delivered".
  const haystack = ` ${normalize(`${found.title} ${found.extra ?? ''}`)} `
  const typed = ` ${normalize(wanted.title)} `
  for (const v of VERSION_WORDS) {
    if (haystack.includes(` ${v} `) && !typed.includes(` ${v} `)) score -= 25
  }
  return Math.max(0, Math.min(100, Math.round(score)))
}

/** Candidates sorted best first, each with its score. */
export function rank<T>(wanted: { title: string; artist: string }, items: T[], describe: (item: T) => { title: string; artist: string; extra?: string }) {
  return items
    .map((item) => ({ item, score: matchScore(wanted, describe(item)) }))
    .sort((a, b) => b.score - a.score)
}

/** Apple's genre names → the shorter names used on the site. Anything else is kept as Apple writes it. */
const GENRES: Record<string, string> = {
  'Hip-Hop/Rap': 'Hip-Hop',
  'R&B/Soul': 'R&B',
  'Urbano latino': 'Latin',
  'Latin Urban': 'Latin',
  Latin: 'Latin',
  'Música Mexicana': 'Latin',
  'Afro-Beat': 'Afrobeats',
  Afrobeats: 'Afrobeats',
  'Afro House': 'Afrobeats',
  'Singer/Songwriter': 'Singer-Songwriter',
}

export function siteGenre(appleGenre: string | undefined) {
  if (!appleGenre) return undefined
  return GENRES[appleGenre] ?? appleGenre
}

/** "Jack Of All Trades (Prod by JeetZingh)" → "Jack Of All Trades". */
export function cleanTitle(title: string) {
  return title.replace(/\s*[([]\s*prod\.?\s*(by)?\s[^)\]]*[)\]]/i, '').trim()
}

/** Spotify's artist list without Jeet himself, written the way the site does: "A & B", "A, B & C". */
export function cleanArtist(artists: string[]) {
  const others = artists.filter((a) => normalize(a) !== 'jeetzingh')
  const list = others.length ? others : artists
  if (list.length <= 1) return list[0] ?? ''
  return `${list.slice(0, -1).join(', ')} & ${list[list.length - 1]}`
}
