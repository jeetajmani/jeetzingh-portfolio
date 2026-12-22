import { defineQuery } from 'next-sanity'
import { client } from './client'
import { projectId } from './env'

export type Track = {
  _id: string
  title: string
  artist: string
  roles: string[]
  genre: string | null
  releaseDate: string | null
  description: string | null
  spotifyUrl: string | null
  appleMusicUrl: string | null
  youtubeUrl: string | null
  order: number | null
  clipStart: string | null
  clipLength: number | null
  audioUrl: string
  audioMime: string | null
  /** File size in bytes, to turn clip times into a byte range. */
  audioSize: number | null
  /** Byte where audio frames begin (after any ID3 tag). */
  dataStart: number | null
  /** Original cover URL; the player asks the image CDN for a resized copy (see coverUrl). */
  coverUrl: string | null
  /** Tiny blurred preview shown while the cover loads. */
  coverLqip: string | null
  peaks: number[] | null
  duration: number | null
}

const TRACKS_QUERY = defineQuery(`*[_type == "track" && defined(audio.asset)]{
  _id, title, artist, roles, genre, releaseDate, description, spotifyUrl, appleMusicUrl, youtubeUrl, order,
  clipStart, clipLength,
  "audioUrl": audio.asset->url,
  "audioMime": audio.asset->mimeType,
  "audioSize": audio.asset->size,
  "dataStart": waveform.dataStart,
  "coverUrl": cover.asset->url,
  "coverLqip": cover.asset->metadata.lqip,
  "peaks": waveform.peaks,
  "duration": waveform.duration
}`)

/** Tracks for the Work page: by the "order" number first, then newest release first. */
export async function getTracks(): Promise<Track[]> {
  if (!projectId) return []
  // Live site: cached for up to an hour and refreshed instantly by the publish webhook.
  // Local dev: always fresh, since the webhook can't reach localhost.
  const revalidate = process.env.NODE_ENV === 'development' ? 0 : 3600
  const tracks = await client.fetch<Track[]>(TRACKS_QUERY, {}, { next: { revalidate } })
  return tracks.sort((a, b) => {
    const ao = a.order ?? Number.POSITIVE_INFINITY
    const bo = b.order ?? Number.POSITIVE_INFINITY
    if (ao !== bo) return ao - bo
    return (b.releaseDate ?? '').localeCompare(a.releaseDate ?? '')
  })
}

/** The newest releases, for the homepage. */
export async function getLatestTracks(count = 3): Promise<Track[]> {
  const tracks = await getTracks()
  return [...tracks].sort((a, b) => (b.releaseDate ?? '').localeCompare(a.releaseDate ?? '')).slice(0, count)
}

export type SitePhoto = {
  url: string
  alt: string | null
  lqip: string | null
  /** Focal point set in /admin, 0–1 from the top-left of the original image. */
  hotspot: { x: number; y: number } | null
  /** Crop set in /admin: how much is trimmed from each side, 0–1 of the original image. */
  crop: { top: number; bottom: number; left: number; right: number } | null
  /** The original image's size in pixels (needed to apply the crop). */
  dimensions: { width: number; height: number } | null
} | null

export type SiteImages = {
  hero: SitePhoto
  about: SitePhoto
  intro: SitePhoto
  mixing: SitePhoto
  recording: SitePhoto
  production: SitePhoto
}

const SITE_IMAGES_QUERY = defineQuery(`*[_id == "siteImages"][0]{
  "hero": heroImage{ alt, hotspot, crop, "url": asset->url, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions{ width, height } },
  "about": aboutImage{ alt, hotspot, crop, "url": asset->url, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions{ width, height } },
  "intro": introImage{ alt, hotspot, crop, "url": asset->url, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions{ width, height } },
  "mixing": mixingImage{ alt, hotspot, crop, "url": asset->url, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions{ width, height } },
  "recording": recordingImage{ alt, hotspot, crop, "url": asset->url, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions{ width, height } },
  "production": productionImage{ alt, hotspot, crop, "url": asset->url, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions{ width, height } }
}`)

/** Photos managed in /admin → Site images. Empty slots come back null and the page uses its built-in photo. */
export async function getSiteImages(): Promise<SiteImages> {
  const empty: SiteImages = { hero: null, about: null, intro: null, mixing: null, recording: null, production: null }
  if (!projectId) return empty
  const revalidate = process.env.NODE_ENV === 'development' ? 0 : 3600
  try {
    const data = await client.fetch<SiteImages | null>(SITE_IMAGES_QUERY, {}, { next: { revalidate } })
    return {
      hero: data?.hero?.url ? data.hero : null,
      about: data?.about?.url ? data.about : null,
      intro: data?.intro?.url ? data.intro : null,
      mixing: data?.mixing?.url ? data.mixing : null,
      recording: data?.recording?.url ? data.recording : null,
      production: data?.production?.url ? data.production : null,
    }
  } catch {
    return empty
  }
}

export type Testimonial = { _id: string; quote: string; name: string; detail: string | null; link: string | null }

const TESTIMONIALS_QUERY = defineQuery(`*[_type == "testimonial" && defined(quote) && defined(name)] | order(coalesce(order, 9999) asc, _createdAt asc){
  _id, quote, name, detail, link
}`)

/** Testimonials for the homepage, in the order set in /admin. Empty if there are none (the section is hidden). */
export async function getTestimonials(): Promise<Testimonial[]> {
  if (!projectId) return []
  const revalidate = process.env.NODE_ENV === 'development' ? 0 : 3600
  try {
    return await client.fetch<Testimonial[]>(TESTIMONIALS_QUERY, {}, { next: { revalidate } })
  } catch {
    return []
  }
}
