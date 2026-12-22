import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Cover art uploaded through /admin.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
}

export default nextConfig
