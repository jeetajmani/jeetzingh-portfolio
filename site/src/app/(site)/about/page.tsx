import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import PageHeader from '@/components/sections/PageHeader'
import CtaBand from '@/components/sections/CtaBand'

export const metadata: Metadata = {
  title: 'About | JEETZINGH',
  description: 'Jeet Singh (JEETZINGH) is a Canadian producer, recording engineer and mix engineer based in Atlanta, Georgia.',
}

const tools = [
  { name: 'FL Studio', use: 'Production' },
  { name: 'Pro Tools', use: 'Recording & vocal editing' },
  { name: 'Melodyne', use: 'Vocal tuning' },
]

function ArtistLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-fg underline decoration-brand decoration-2 underline-offset-4 transition-colors hover:text-brand-text"
    >
      {children}
    </Link>
  )
}

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About" title="Jeet Singh" />

      <section className="border-b border-line">
        <div className="container mx-auto flex flex-wrap gap-14 px-4 py-16 md:px-8 md:py-24">
          <figure className="m-0 w-full max-w-[460px] flex-[1_1_320px] self-start">
            <Image
              src="/images/jeetzingh-profile.jpg"
              alt="Jeet working at a studio desk in front of monitors and speakers"
              width={920}
              height={920}
              sizes="(max-width: 768px) 100vw, 460px"
              className="block aspect-[4/5] w-full object-cover object-[60%_center] shadow-[16px_16px_0_var(--color-brand)]"
            />
          </figure>

          <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-6 text-lg leading-relaxed text-subtle">
            <p className="text-2xl leading-snug text-fg md:text-3xl">
              Jeet Singh, aka <ArtistLink href="https://www.instagram.com/jeetzingh">JEETZINGH</ArtistLink>, is a Canadian
              musician, producer, and audio engineer currently based in Atlanta, Georgia.
            </p>
            <p>
              With a deep love for the entire music creation process, from the first spark of inspiration to the final
              master, Jeet thrives in wearing multiple hats: music producer, recording engineer, and mixing engineer.
            </p>
            <p>
              Jeet has collaborated with a diverse range of artists, from local talents to international stars. His work
              spans various genres, including hip-hop, afrobeats, latin, and R&amp;B. He has a knack for blending different
              styles and influences, creating luscious soundscapes that resonate with listeners. Jeet served as a recording
              engineer at <ArtistLink href="https://www.instagram.com/capitalwavestudio">Capital Wave Studio</ArtistLink>,
              where he recorded and mixed dozens of tracks across genres. Jeet has been commended for his blazing speed,
              immaculate attention to detail, and ability to provide quality music as a recording engineer and has worked
              closely with artists such as <ArtistLink href="https://www.instagram.com/c.c.official">Cerbeus</ArtistLink>,{' '}
              <ArtistLink href="https://www.instagram.com/fromyoursabani">FromYoursAbani</ArtistLink>, and{' '}
              <ArtistLink href="https://www.instagram.com/ariyomakesmusic">Ariyo</ArtistLink>.
            </p>
            <p>
              Jeet’s approach to music is both technical and artistic, with a commitment to building workflows that are not
              only efficient but also deeply personal. Every mix, every take, and every creative decision reflects a passion
              for detail and a desire to bring out the best in every artist he works with.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="container mx-auto px-4 py-16 md:px-8 md:py-20">
          <h2 className="mb-8 text-sm font-semibold uppercase tracking-[0.16em] text-subtle">Studio &amp; tools</h2>
          <ul className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-3">
            {tools.map((tool) => (
              <li key={tool.name} className="flex flex-col gap-2 bg-bg p-6">
                <span className="text-3xl font-black uppercase" style={{ fontStretch: '75%' }}>{tool.name}</span>
                <span className="text-subtle">{tool.use}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl leading-relaxed text-subtle">
            FL Studio has been home for production for over half a decade. For recording and vocal tracking, Pro Tools,
            with its vocal editing and seamless Melodyne integration, brings performances to life with precision and polish.
          </p>
        </div>
      </section>

      <CtaBand title="Let’s work together" />
    </>
  )
}
