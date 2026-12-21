'use client'

import { useEffect, useState } from 'react'
import { useClient } from 'sanity'
import { Badge, Box, Button, Card, Checkbox, Container, Flex, Heading, Stack, Text, TextInput } from '@sanity/ui'
import { cleanArtist, cleanTitle, matchScore, rank, siteGenre } from '@/lib/trackMatch'
import { ROLES } from '../schemaTypes/trackType'
import { searchApple } from '../lookup/apple'
import { downloadFirst, getSpotifyDetails } from '../lookup/spotify'
import type { PlaylistResponse, PlaylistTrack } from '@/app/api/spotify-playlist/route'
import type { LookupResponse } from '@/app/api/track-lookup/route'

const DEFAULT_PLAYLIST = 'https://open.spotify.com/playlist/6dl98ftpLVZeJIsQ7qMpxk'
const STORAGE_KEY = 'import.playlistUrl'
// Apple's search allows roughly 20 requests a minute, and a song missing from its search takes several (artist catalogue lookups).
const PAUSE_BETWEEN_SONGS = 5000

type Existing = { _id: string; title?: string; artist?: string; spotifyUrl?: string }
type RowState = 'new' | 'onSite' | 'draft'
type Row = PlaylistTrack & {
  cleanTitle: string
  cleanArtist: string
  state: RowState
  existingId?: string
  selected: boolean
  result?: { status: 'working' | 'done' | 'error'; id?: string; notes: string[] }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Import tab in /admin: reads a Spotify playlist and creates a draft track for each ticked song, filled in from
 * Spotify, Apple Music and YouTube. Drafts aren't on the site: each still needs its audio, clip and a Publish.
 */
export function ImportTool() {
  const client = useClient({ apiVersion: '2026-12-01' })
  const [url, setUrl] = useState(DEFAULT_PLAYLIST)
  const [status, setStatus] = useState<'idle' | 'loading' | 'loaded' | 'importing' | 'finished' | 'error'>('idle')
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [rows, setRows] = useState<Row[]>([])
  const [roles, setRoles] = useState<string[]>(['Production'])

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) setUrl(saved)
  }, [])

  const load = async () => {
    setStatus('loading')
    setError('')
    try {
      window.localStorage.setItem(STORAGE_KEY, url)
      const [res, existing] = await Promise.all([
        fetch(`/api/spotify-playlist?url=${encodeURIComponent(url)}`),
        client.fetch<Existing[]>('*[_type == "track"]{_id, title, artist, spotifyUrl}'),
      ])
      const data = (await res.json()) as PlaylistResponse & { error?: string }
      if (!res.ok) throw new Error(data.error ?? `Couldn’t read the playlist (${res.status})`)

      const next = data.tracks.map((t): Row => {
        const title = cleanTitle(t.title)
        const artist = cleanArtist(t.artists)
        // Already in /admin: same Spotify link, or the same title and artist.
        const matches = existing.filter(
          (e) =>
            e.spotifyUrl?.includes(t.id) ||
            (e.title && e.artist && matchScore({ title: e.title, artist: e.artist }, { title, artist: t.artists.join(', ') }) >= 85)
        )
        const published = matches.find((m) => !m._id.startsWith('drafts.'))
        const draft = matches.find((m) => m._id.startsWith('drafts.'))
        const state: RowState = published ? 'onSite' : draft ? 'draft' : 'new'
        return {
          ...t,
          cleanTitle: title,
          cleanArtist: artist,
          state,
          existingId: (published ?? draft)?._id.replace(/^drafts\./, ''),
          selected: state === 'new',
        }
      })
      setName(data.name)
      setRows(next)
      setStatus('loaded')
    } catch (e) {
      setStatus('error')
      setError(e instanceof Error ? e.message : 'Couldn’t read the playlist')
    }
  }

  const update = (id: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const importOne = async (row: Row) => {
    const notes: string[] = []
    const wanted = { title: row.cleanTitle, artist: row.cleanArtist }
    const doc: Record<string, unknown> = {
      _type: 'track',
      title: row.cleanTitle,
      artist: row.cleanArtist,
      spotifyUrl: row.url,
      roles,
      clipStart: '0:00',
      clipLength: 30,
    }

    // Spotify: release date and the cover as uploaded (often 2000px). Apple's 3000px cover wins when it has the song.
    const spotify = await getSpotifyDetails(row.url)
    if (spotify?.releaseDate) doc.releaseDate = spotify.releaseDate
    let coverUrls: (string | undefined)[] = [spotify?.imageFull, spotify?.image]
    let coverFrom = 'Spotify'

    // Apple Music: link, genre, release date, 3000px cover.
    try {
      const best = rank(wanted, await searchApple(row.cleanTitle, row.cleanArtist), (c) => c)[0]
      if (best && best.score >= 60) {
        const a = best.item
        doc.appleMusicUrl = a.url
        if (a.genre) doc.genre = siteGenre(a.genre)
        if (a.releaseDate && !doc.releaseDate) doc.releaseDate = a.releaseDate
        coverUrls = [a.artwork, ...coverUrls]
        coverFrom = 'Apple Music'
        notes.push(best.score >= 85 ? 'Apple Music matched' : `Apple Music: check the match (“${a.title}”)`)
      } else {
        notes.push('Not on Apple Music')
      }
    } catch {
      notes.push('Apple Music search failed: use Find on the track')
    }

    const blob = await downloadFirst(coverUrls)
    if (blob) {
      const asset = await client.assets.upload('image', blob, {
        filename: `${row.cleanTitle} - ${row.cleanArtist} cover.jpg`,
        contentType: blob.type || 'image/jpeg',
      })
      doc.cover = { _type: 'image', asset: { _type: 'reference', _ref: asset._id } }
      notes.push(`cover from ${coverFrom}`)
    } else {
      notes.push('no cover found')
    }

    // YouTube, when a key is set up.
    try {
      const res = await fetch(
        `/api/track-lookup?only=youtube&title=${encodeURIComponent(row.cleanTitle)}&artist=${encodeURIComponent(row.cleanArtist)}`
      )
      const data = (await res.json()) as LookupResponse
      if (data.youtube.enabled) {
        const best = rank(wanted, data.youtube.candidates, (c) => c)[0]
        if (best && best.score >= 60) {
          doc.youtubeUrl = best.item.url
          notes.push('YouTube matched')
        } else notes.push('Not found on YouTube')
      }
    } catch {
      // YouTube is optional.
    }

    const id = crypto.randomUUID()
    await client.create({ _id: `drafts.${id}`, ...doc } as { _id: string; _type: string })
    notes.push(doc.genre ? 'Still needs: audio, clip' : 'Still needs: audio, clip, genre')
    return { id, notes }
  }

  const runImport = async () => {
    setStatus('importing')
    const queue = rows.filter((r) => r.selected)
    for (let i = 0; i < queue.length; i++) {
      const row = queue[i]
      update(row.id, { result: { status: 'working', notes: [] } })
      try {
        const { id, notes } = await importOne(row)
        update(row.id, { selected: false, state: 'draft', existingId: id, result: { status: 'done', id, notes } })
      } catch (e) {
        update(row.id, { result: { status: 'error', notes: [e instanceof Error ? e.message : 'Import failed'] } })
      }
      if (i < queue.length - 1) await wait(PAUSE_BETWEEN_SONGS)
    }
    setStatus('finished')
  }

  const selectedCount = rows.filter((r) => r.selected).length
  const busy = status === 'loading' || status === 'importing'

  return (
    <Container width={2} padding={4} paddingY={5}>
      <Stack space={5}>
        <Stack space={3}>
          <Heading size={3}>Import from a Spotify playlist</Heading>
          <Text muted size={1}>
            Creates a draft track for each song you tick, filled in from Spotify, Apple Music and YouTube. Drafts aren’t
            on the site: open each one, upload the audio, pick the clip and Publish.
          </Text>
        </Stack>

        <Flex gap={2}>
          <Box flex={1}>
            <TextInput value={url} onChange={(e) => setUrl(e.currentTarget.value)} placeholder="Spotify playlist link" />
          </Box>
          <Button text={status === 'loading' ? 'Loading…' : 'Load playlist'} tone="primary" disabled={busy || !url} onClick={() => void load()} />
        </Flex>

        {error ? (
          <Card padding={3} radius={2} tone="critical" border>
            <Text size={1}>{error}</Text>
          </Card>
        ) : null}

        {rows.length ? (
          <Stack space={4}>
            <Card padding={3} radius={2} border>
              <Stack space={3}>
                <Text size={1} weight="semibold">
                  My role on the imported songs (you can change each one later)
                </Text>
                <Flex gap={4} wrap="wrap">
                  {ROLES.map((role) => (
                    <Flex key={role} as="label" align="center" gap={2} style={{ cursor: 'pointer' }}>
                      <Checkbox
                        checked={roles.includes(role)}
                        disabled={busy}
                        onChange={(e) => {
                          const on = e.currentTarget.checked
                          setRoles((rs) => (on ? [...rs, role] : rs.filter((r) => r !== role)))
                        }}
                      />
                      <Text size={1}>{role}</Text>
                    </Flex>
                  ))}
                </Flex>
              </Stack>
            </Card>

            <Flex align="center" gap={3} wrap="wrap">
              <Box flex={1}>
                <Text size={1} muted>
                  {name}: {rows.length} songs, {rows.filter((r) => r.state === 'new').length} not in /admin yet
                </Text>
              </Box>
              <Button
                mode="bleed"
                text="Tick all new"
                disabled={busy}
                onClick={() => setRows((rs) => rs.map((r) => ({ ...r, selected: r.state === 'new' })))}
              />
              <Button mode="bleed" text="Untick all" disabled={busy} onClick={() => setRows((rs) => rs.map((r) => ({ ...r, selected: false })))} />
              <Button
                tone="primary"
                text={status === 'importing' ? 'Importing…' : `Create ${selectedCount} draft${selectedCount === 1 ? '' : 's'}`}
                disabled={busy || !selectedCount || !roles.length}
                onClick={() => void runImport()}
              />
            </Flex>

            <Card radius={2} border>
              <Stack>
                {rows.map((row, i) => (
                  <Card key={row.id} padding={3} borderTop={i > 0}>
                    <Flex gap={3} align="flex-start">
                      <Checkbox
                        checked={row.selected}
                        disabled={busy || row.result?.status === 'done'}
                        onChange={(e) => {
                          const on = e.currentTarget.checked
                          update(row.id, { selected: on })
                        }}
                        style={{ marginTop: 2 }}
                      />
                      <Stack space={2} flex={1}>
                        <Text size={1} weight="medium">
                          {row.cleanTitle} — {row.cleanArtist}
                        </Text>
                        {row.result?.notes.length ? (
                          <Text size={1} muted>
                            {row.result.notes.join(' · ')}
                          </Text>
                        ) : null}
                      </Stack>
                      {row.result?.status === 'working' ? (
                        <Badge tone="primary">Working…</Badge>
                      ) : row.result?.status === 'error' ? (
                        <Badge tone="critical">Failed</Badge>
                      ) : row.state === 'onSite' ? (
                        <Badge tone="positive">On the site</Badge>
                      ) : row.state === 'draft' ? (
                        <Badge tone="caution">Draft</Badge>
                      ) : null}
                      {row.existingId ? (
                        <a href={`/admin/intent/edit/id=${row.existingId};type=track`} style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                          Open
                        </a>
                      ) : (
                        <a href={row.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                          Spotify ↗
                        </a>
                      )}
                    </Flex>
                  </Card>
                ))}
              </Stack>
            </Card>

            {status === 'finished' ? (
              <Card padding={3} radius={2} tone="positive" border>
                <Text size={1}>
                  Done. Open each draft (Tracks in the sidebar, or Open above), upload its audio, pick the clip, then Publish.
                </Text>
              </Card>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </Container>
  )
}
