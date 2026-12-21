import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// /sitemap.xml: the public pages, for search engines.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: '/', priority: 1 },
    { path: '/mywork', priority: 0.9 },
    { path: '/whatido', priority: 0.8 },
    { path: '/about', priority: 0.7 },
    { path: '/contact', priority: 0.6 },
  ]
  return pages.map(({ path, priority }) => ({ url: `${SITE_URL}${path}`, changeFrequency: 'monthly', priority }))
}
