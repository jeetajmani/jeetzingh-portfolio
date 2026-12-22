import type { Metadata } from 'next'
import PageHeader from '@/components/sections/PageHeader'
import CtaBand from '@/components/sections/CtaBand'
import Player from '@/components/work/Player'
import { getTracks } from '@/sanity/queries'

export const metadata: Metadata = {
  title: 'My Work | JEETZINGH',
  description: 'Listen to records produced, recorded and mixed by JEETZINGH.',
}

// Rebuilt when a track is published in /admin (the Sanity webhook), and at least hourly as a fallback.
export const revalidate = 3600

export default async function MyWorkPage() {
  const tracks = await getTracks()

  return (
    <>
      <PageHeader
        eyebrow="Selected records"
        title="Projects"
        intro="Records I’ve produced, recorded or mixed, in short previews. Press play and let it run."
      />
      <Player tracks={tracks} />
      <CtaBand title="Want your song on this list?" />
    </>
  )
}
