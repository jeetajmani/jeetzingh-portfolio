import type { ImageLoaderProps } from 'next/image'

/**
 * next/image loader for Sanity covers: the image CDN resizes the 3000px upload to the width the
 * browser actually needs and sends WebP/AVIF, so a 5 MB original arrives as roughly 4–200 KB.
 */
export function sanityLoader({ src, width, quality }: ImageLoaderProps): string {
  const url = new URL(src)
  url.searchParams.set('w', String(width))
  url.searchParams.set('h', String(width))
  url.searchParams.set('fit', 'crop')
  url.searchParams.set('auto', 'format')
  url.searchParams.set('q', String(quality ?? 75))
  return url.toString()
}
