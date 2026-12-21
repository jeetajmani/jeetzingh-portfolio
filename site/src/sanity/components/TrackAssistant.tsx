'use client'

import { useState } from 'react'
import { set, useClient, type ObjectInputProps } from 'sanity'
import { Box, Button, Card, Checkbox, Flex, Select, Stack, Text } from '@sanity/ui'
import { rank, siteGenre } from '@/lib/trackMatch'
import { lookupAppleLink, searchApple, type AppleCandidate } from '../lookup/apple'
import { downloadFirst, getSpotifyDetails } from '../lookup/spotify'
import type { SpotifyTrackDetails } from '@/app/api/spotify-track/route'
import type { LookupCandidate, LookupResponse, LookupSource } from '@/app/api/track-lookup/route'

type TrackDoc = {
  title?: string
  artist?: string
  appleMusicUrl?: string
  spotifyUrl?: string
  youtubeUrl?: string
  genre?: string
  releaseDate?: string
  cover?: { asset?: { _ref?: string } }
}

type Ranked<T> = { item: T; score: number }[]

type FieldKey = 'appleMusicUrl' | 'spotifyUrl' | 'youtubeUrl' | 'genre' | 'releaseDate' | 'cover'
const FIELD_LABELS: Record<FieldKey, string> = {
  appleMusicUrl: 'Apple Music link',
  spotifyUrl: 'Spotify link',
  youtubeUrl: 'YouTube link',
  genre: 'Genre',
  releaseDate: 'Release date',
  cover: 'Cover art',
}

const searchLinks = (title: string, artist: string) => {
  const q = encodeURIComponent(`${artist} ${title}`)
  return {
    spotify: `https://open.spotify.com/search/${q}`,
    youtube: `https://www.youtube.com/results?search_query=${q}`,
    apple: `https://music.apple.com/us/search?term=${q}`,
  }
}

function describe(c: LookupCandidate) {
  return { title: c.title, artist: c.artist, extra: c.extra }
}

/** One source's matches: a dropdown preselected on the best one, with a thumbnail and a link to check it. */
function SourcePicker<T extends LookupCandidate>({
  name,
  ranked,
  picked,
  onPick,
  disabledNote,
  emptyNote,
  error,
}: {
  name: string
  ranked: Ranked<T>
  picked: number
  onPick: (i: number) => void
  disabledNote?: React.ReactNode
  emptyNote?: React.ReactNode
  error?: string
}) {
  const current = picked >= 0 ? ranked[picked]?.item : undefined
  return (
    <Card padding={3} radius={2} border>
      <Stack space={3}>
        <Text size={1} weight="semibold">
          {name}
        </Text>
        {disabledNote ? (
          <Text size={1} muted>
            {disabledNote}
          </Text>
        ) : error ? (
          <Text size={1} style={{ color: 'var(--card-badge-critical-fg-color, #c00)' }}>
            {error}
          </Text>
        ) : ranked.length === 0 ? (
          <Text size={1} muted>
            {emptyNote ?? 'No match found.'}
          </Text>
        ) : (
          <Flex gap={3} align="center">
            {current?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.image} alt="" width={48} height={48} style={{ objectFit: 'cover', flex: 'none', borderRadius: 3 }} />
            ) : null}
            <Box flex={1}>
              <Select fontSize={1} value={String(picked)} onChange={(e) => onPick(Number(e.currentTarget.value))}>
                {ranked.map(({ item, score }, i) => (
                  <option key={item.url} value={i}>
                    {`${score >= 85 ? '✓ ' : score < 60 ? '? ' : ''}${item.title} — ${item.artist}${item.extra ? ` · ${item.extra}` : ''}`}
                  </option>
                ))}
                <option value={-1}>None of these</option>
              </Select>
            </Box>
            {current ? (
              <a href={current.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                Open ↗
              </a>
            ) : null}
          </Flex>
        )}
      </Stack>
    </Card>
  )
}

/**
 * Top of every track in /admin: from the title and artist, finds the song on Apple Music, Spotify and YouTube and
 * fills in the links, genre, release date and full-size cover. Nothing is written until "Fill in" is pressed, and
 * nothing goes live until the track is published, so every value can be checked first.
 */
export function TrackAssistant(props: ObjectInputProps) {
  const doc = (props.value ?? {}) as TrackDoc
  const { onChange } = props
  const client = useClient({ apiVersion: '2026-12-01' })
  const title = doc.title?.trim() ?? ''
  const artist = doc.artist?.trim() ?? ''

  const [status, setStatus] = useState<'idle' | 'searching' | 'found' | 'applying' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  const [apple, setApple] = useState<{ ranked: Ranked<AppleCandidate>; error?: string }>({ ranked: [] })
  const [remote, setRemote] = useState<{ spotify: LookupSource & { ranked: Ranked<LookupCandidate> }; youtube: LookupSource & { ranked: Ranked<LookupCandidate> } } | null>(null)
  const [picks, setPicks] = useState({ apple: -1, spotify: -1, youtube: -1 })
  const [checked, setChecked] = useState<Record<FieldKey, boolean>>({} as Record<FieldKey, boolean>)
  const [searchedFor, setSearchedFor] = useState('')
  // Release date and full-size cover from the song's Spotify page, for songs Apple Music doesn't have.
  const [spotifyDetails, setSpotifyDetails] = useState<SpotifyTrackDetails | null>(null)

  const appleItem = picks.apple >= 0 ? apple.ranked[picks.apple]?.item : undefined
  const spotifyItem = remote && picks.spotify >= 0 ? remote.spotify.ranked[picks.spotify]?.item : undefined
  const youtubeItem = remote && picks.youtube >= 0 ? remote.youtube.ranked[picks.youtube]?.item : undefined

  // What would be written, field by field.
  const proposed: Partial<Record<FieldKey, string>> = {
    appleMusicUrl: appleItem?.url,
    spotifyUrl: spotifyItem?.url,
    youtubeUrl: youtubeItem?.url,
    genre: siteGenre(appleItem?.genre),
    releaseDate: spotifyDetails?.releaseDate ?? appleItem?.releaseDate ?? spotifyItem?.releaseDate,
    cover: appleItem?.artwork ?? spotifyDetails?.imageFull,
  }
  const coverSource = appleItem?.artwork ? '3000×3000 from Apple Music' : 'full size from Spotify'
  const currentValue = (key: FieldKey) => (key === 'cover' ? (doc.cover?.asset?._ref ? 'a cover is uploaded' : undefined) : doc[key])

  const search = async () => {
    setStatus('searching')
    setError('')
    const wanted = { title, artist }
    try {
      const [appleResult, remoteResult] = await Promise.all([
        // A pasted Apple Music link is used as is (first in the list); the search fills in alternatives.
        Promise.all([
          doc.appleMusicUrl ? lookupAppleLink(doc.appleMusicUrl).catch(() => null) : null,
          searchApple(title, artist),
        ]).then(
          ([pasted, items]) => ({
            ranked: [
              ...(pasted ? [{ item: pasted, score: 100 }] : []),
              ...rank(wanted, items, describe).filter((r) => r.item.url !== pasted?.url),
            ],
          }),
          (e: unknown) => ({ ranked: [] as Ranked<AppleCandidate>, error: e instanceof Error ? e.message : 'Apple Music search failed' })
        ),
        fetch(`/api/track-lookup?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`).then(async (res) => {
          if (!res.ok) throw new Error(`Lookup failed (${res.status})`)
          return (await res.json()) as LookupResponse
        }),
      ])
      // Hide results that are clearly a different song.
      const plausible = (cs: LookupCandidate[]) => rank(wanted, cs, describe).filter((r) => r.score >= 50)
      const spotify = { ...remoteResult.spotify, ranked: plausible(remoteResult.spotify.candidates) }
      const youtube = { ...remoteResult.youtube, ranked: plausible(remoteResult.youtube.candidates) }
      setApple(appleResult)
      setRemote({ spotify, youtube })
      // Preselect the best match only when it's a convincing one.
      const best = (r: Ranked<unknown>) => (r.length && r[0].score >= 60 ? 0 : -1)
      const nextPicks = { apple: best(appleResult.ranked), spotify: best(spotify.ranked), youtube: best(youtube.ranked) }
      setPicks(nextPicks)
      const spotifyLink = doc.spotifyUrl || (nextPicks.spotify >= 0 ? spotify.ranked[0].item.url : undefined)
      setSpotifyDetails(spotifyLink ? await getSpotifyDetails(spotifyLink) : null)
      // Fill empty fields by default; leave anything already typed in alone unless ticked.
      setChecked({
        appleMusicUrl: !doc.appleMusicUrl,
        spotifyUrl: !doc.spotifyUrl,
        youtubeUrl: !doc.youtubeUrl,
        genre: !doc.genre,
        releaseDate: !doc.releaseDate,
        cover: !doc.cover?.asset?._ref,
      })
      setSearchedFor(`${title} — ${artist}`)
      setStatus('found')
    } catch (e) {
      setStatus('error')
      setError(e instanceof Error ? e.message : 'Search failed')
    }
  }

  const apply = async () => {
    setStatus('applying')
    setError('')
    try {
      const patches = []
      for (const key of ['appleMusicUrl', 'spotifyUrl', 'youtubeUrl', 'genre', 'releaseDate'] as const) {
        const v = proposed[key]
        if (checked[key] && v) patches.push(set(v, [key]))
      }
      if (checked.cover && proposed.cover) {
        const blob = await downloadFirst([proposed.cover, appleItem ? undefined : spotifyDetails?.image])
        if (!blob) throw new Error('Couldn’t download the cover')
        const asset = await client.assets.upload('image', blob, {
          filename: `${title} - ${artist} cover.jpg`,
          contentType: blob.type || 'image/jpeg',
        })
        patches.push(set({ _type: 'image', asset: { _type: 'reference', _ref: asset._id } }, ['cover']))
      }
      if (patches.length) onChange(patches)
      setStatus('done')
    } catch (e) {
      setStatus('error')
      setError(e instanceof Error ? e.message : 'Couldn’t fill in the fields')
    }
  }

  const links = searchLinks(title, artist)
  const stale = searchedFor && searchedFor !== `${title} — ${artist}`
  const showResults = (status === 'found' || status === 'applying' || status === 'done' || (status === 'error' && remote)) && !stale
  const toFill = (Object.keys(FIELD_LABELS) as FieldKey[]).filter((k) => proposed[k])

  const panel = (
    <Card padding={4} radius={3} tone="primary" border>
      <Stack space={4}>
        <Flex align="center" gap={3} wrap="wrap">
          <Stack space={2} flex={1}>
            <Text size={2} weight="semibold">
              Fill in from Apple Music, Spotify &amp; YouTube
            </Text>
            <Text size={1} muted>
              {title && artist
                ? 'Finds the links, genre, release date and full-size cover. You check them before anything is saved.'
                : 'Type the title and artist below first.'}
            </Text>
          </Stack>
          <Button
            tone="primary"
            text={status === 'searching' ? 'Searching…' : showResults ? 'Search again' : 'Find'}
            disabled={!title || !artist || status === 'searching' || status === 'applying'}
            onClick={() => void search()}
          />
        </Flex>

        {showResults ? (
          <Stack space={3}>
            <SourcePicker
              name="Apple Music (also gives genre, release date and cover)"
              ranked={apple.ranked}
              picked={picks.apple}
              onPick={(i) => setPicks((p) => ({ ...p, apple: i }))}
              error={apple.error}
              emptyNote={
                <>
                  Not on Apple Music under this title and artist.{' '}
                  <a href={links.apple} target="_blank" rel="noopener noreferrer">
                    Search Apple Music ↗
                  </a>{' '}
                  to double-check.
                </>
              }
            />
            <SourcePicker
              name="Spotify"
              ranked={remote?.spotify.ranked ?? []}
              picked={picks.spotify}
              onPick={(i) => setPicks((p) => ({ ...p, spotify: i }))}
              error={remote?.spotify.error}
              disabledNote={
                remote && !remote.spotify.enabled ? (
                  doc.spotifyUrl ? (
                    <>Using the Spotify link below{spotifyDetails ? ' (its release date and cover are offered here)' : ''}.</>
                  ) : (
                    <>
                      Search isn’t connected (needs Spotify keys).{' '}
                      <a href={links.spotify} target="_blank" rel="noopener noreferrer">
                        Search Spotify ↗
                      </a>
                      , paste the link below, then Search again to get its cover and release date.
                    </>
                  )
                ) : undefined
              }
            />
            <SourcePicker
              name="YouTube"
              ranked={remote?.youtube.ranked ?? []}
              picked={picks.youtube}
              onPick={(i) => setPicks((p) => ({ ...p, youtube: i }))}
              error={remote?.youtube.error}
              disabledNote={
                remote && !remote.youtube.enabled ? (
                  <>
                    Not connected yet (needs a YouTube key).{' '}
                    <a href={links.youtube} target="_blank" rel="noopener noreferrer">
                      Search YouTube ↗
                    </a>{' '}
                    and paste the link below.
                  </>
                ) : undefined
              }
            />

            {toFill.length ? (
              <Card padding={3} radius={2} border>
                <Stack space={3}>
                  <Text size={1} weight="semibold">
                    Fill in
                  </Text>
                  {toFill.map((key) => {
                    const now = currentValue(key)
                    const next = proposed[key]!
                    const same = now === next
                    return (
                      <Flex key={key} gap={3} align="flex-start" as="label" style={{ cursor: same ? 'default' : 'pointer' }}>
                        <Checkbox
                          checked={!same && !!checked[key]}
                          disabled={same}
                          onChange={(e) => {
                            const on = e.currentTarget.checked
                            setChecked((c) => ({ ...c, [key]: on }))
                          }}
                          style={{ marginTop: 2 }}
                        />
                        {key === 'cover' && (appleItem?.image ?? spotifyDetails?.image) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={appleItem?.image ?? spotifyDetails?.image} alt="" width={40} height={40} style={{ objectFit: 'cover', borderRadius: 3 }} />
                        ) : null}
                        <Stack space={2} flex={1}>
                          <Text size={1} weight="medium">
                            {FIELD_LABELS[key]}
                            {key === 'cover' ? ` (${coverSource})` : ''}
                          </Text>
                          {key !== 'cover' ? (
                            <Text size={1} muted style={{ wordBreak: 'break-all' }}>
                              {next}
                            </Text>
                          ) : null}
                          {same ? (
                            <Text size={1} muted>
                              Already set.
                            </Text>
                          ) : now ? (
                            <Text size={1} muted>
                              Replaces: {key === 'cover' ? 'the current cover' : now}
                            </Text>
                          ) : null}
                        </Stack>
                      </Flex>
                    )
                  })}
                  <Flex gap={3} align="center" wrap="wrap">
                    <Button
                      tone="primary"
                      text={status === 'applying' ? 'Filling in…' : 'Fill in the ticked fields'}
                      disabled={status === 'applying' || !toFill.some((k) => checked[k] && currentValue(k) !== proposed[k])}
                      onClick={() => void apply()}
                    />
                    {status === 'done' ? (
                      <Text size={1}>Done. Choose your roles, pick the clip below, then Publish.</Text>
                    ) : null}
                  </Flex>
                </Stack>
              </Card>
            ) : null}
          </Stack>
        ) : null}

        {status === 'error' && error ? (
          <Text size={1} style={{ color: 'var(--card-badge-critical-fg-color, #c00)' }}>
            {error}
          </Text>
        ) : null}
      </Stack>
    </Card>
  )

  return (
    <Stack space={5}>
      {panel}
      {props.renderDefault(props)}
    </Stack>
  )
}
