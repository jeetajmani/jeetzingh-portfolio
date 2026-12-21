'use client'

import Image, { type ImageLoaderProps } from 'next/image'
import type { SitePhoto as Photo } from '@/sanity/queries'

/**
 * A portrait photo that comes from /admin → Site images when one is uploaded, or the built-in file otherwise.
 * Sanity's image CDN does the resizing and the 4:5 crop around the hotspot, so a large upload arrives small.
 * (A client component because next/image needs the loader function in the browser.)
 */
export default function SitePhoto({
  photo,
  fallbackSrc,
  fallbackAlt,
  sizes,
  priority,
  className = '',
}: {
  photo: Photo
  fallbackSrc: string
  fallbackAlt: string
  sizes: string
  priority?: boolean
  className?: string
}) {
  const classes = `block aspect-[4/5] w-full object-cover ${className}`

  if (!photo) {
    return (
      <Image src={fallbackSrc} alt={fallbackAlt} width={800} height={1000} sizes={sizes} priority={priority} className={classes} />
    )
  }

  const loader = ({ src, width, quality }: ImageLoaderProps) => {
    const url = new URL(src)
    url.searchParams.set('w', String(width))
    url.searchParams.set('h', String(Math.round(width * 1.25)))
    url.searchParams.set('fit', 'crop')
    if (photo.hotspot) {
      url.searchParams.set('crop', 'focalpoint')
      url.searchParams.set('fp-x', photo.hotspot.x.toFixed(3))
      url.searchParams.set('fp-y', photo.hotspot.y.toFixed(3))
    }
    url.searchParams.set('auto', 'format')
    url.searchParams.set('q', String(quality ?? 80))
    return url.toString()
  }

  return (
    <Image
      loader={loader}
      src={photo.url}
      alt={photo.alt ?? fallbackAlt}
      width={1040}
      height={1300}
      sizes={sizes}
      priority={priority}
      placeholder={photo.lqip ? 'blur' : 'empty'}
      blurDataURL={photo.lqip ?? undefined}
      className={classes}
    />
  )
}
