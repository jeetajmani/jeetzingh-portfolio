// Reads Spotify's public embed pages (the players other sites use), which need no API keys. Server-side only.
// Not an official API: if Spotify changes those pages, these throw and the /admin tools say so.

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko)'

export async function readSpotifyEmbed(kind: 'playlist' | 'track', id: string) {
  const res = await fetch(`https://open.spotify.com/embed/${kind}/${id}`, { headers: { 'User-Agent': UA }, cache: 'no-store' })
  if (!res.ok) throw new Error(`Spotify answered ${res.status}`)
  const html = await res.text()
  const json = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html)?.[1]
  const entity = json ? JSON.parse(json)?.props?.pageProps?.state?.data?.entity : undefined
  if (!entity) throw new Error('Spotify’s page changed and couldn’t be read')
  return entity as Record<string, unknown>
}

/** The id in a Spotify link: open.spotify.com/track/<id>?si=… or spotify:track:<id>. */
export function spotifyId(kind: 'playlist' | 'track', link: string) {
  return new RegExp(`${kind}[/:]([A-Za-z0-9]{10,40})`).exec(link)?.[1]
}

/**
 * Spotify cover URLs end in a size code + image id. "ab67616d000082c1" is the cover as uploaded (often 2000px or
 * more); "ab67616d0000b273" is the 640px copy shown in the embed.
 */
export function fullSizeCover(url: string) {
  return url.replace(/ab67616d0000(?:b273|1e02|4851)/, 'ab67616d000082c1')
}
