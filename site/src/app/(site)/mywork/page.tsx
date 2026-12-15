import type { Metadata } from 'next'
import PageHeader from '@/components/sections/PageHeader'
import CtaBand from '@/components/sections/CtaBand'

export const metadata: Metadata = {
  title: 'Work | JEETZINGH',
  description: 'Released projects mixed, recorded and produced by JEETZINGH.',
}

const playlists = [
  '6dl98ftpLVZeJIsQ7qMpxk',
  '6dJjdAI6tdIH8rhidD2dek',
  '1CJHFVVkldbxKN7u8QXZSc',
]

export default function MyWorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Projects"
        intro="A full overview of my contributions to projects that have been released to the public."
      />

      <section>
        <div className="container mx-auto flex flex-col gap-10 px-4 py-16 md:px-8 md:py-24">
          {playlists.map((id) => (
            <iframe
              key={id}
              title="JEETZINGH credits playlist on Spotify"
              src={`https://open.spotify.com/embed/playlist/${id}?utm_source=generator&theme=0`}
              width="100%"
              height="372"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              className="block w-full rounded-xl border-0"
            />
          ))}
        </div>
      </section>

      <CtaBand title="Want your song on this list?" />
    </>
  )
}
