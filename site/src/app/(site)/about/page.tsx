import Link from 'next/link'
import type { Metadata } from 'next'
import PageHeader from '@/components/sections/PageHeader'
import CtaBand from '@/components/sections/CtaBand'
import SitePhoto from '@/components/sections/SitePhoto'
import { getSiteImages } from '@/sanity/queries'

export const metadata: Metadata = {
  title: 'About me | JEETZINGH',
  description: 'Jeet Singh (JEETZINGH) is a Canadian producer and engineer making records with artists across Pop, R&B, Hip-Hop, Afrobeats and Latin.',
}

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

export default async function AboutPage() {
  const { about } = await getSiteImages()

  return (
    <>
      <PageHeader eyebrow="About me" title="JeetZingh" />

      <section className="border-b border-line">
        <div className="container mx-auto flex flex-wrap gap-14 px-4 py-16 md:px-8 md:py-24">
          <figure className="m-0 w-full max-w-[460px] flex-[1_1_320px] self-start">
            {/* Managed in /admin → Site images → About page photo */}
            <SitePhoto
              photo={about}
              fallbackSrc="/images/jeetzingh-profile.jpg"
              fallbackAlt="Jeet working at a studio desk in front of monitors and speakers"
              sizes="(max-width: 768px) 100vw, 460px"
              className="object-[60%_center] shadow-[16px_16px_0_var(--color-brand)]"
            />
          </figure>

          <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-6 text-lg leading-relaxed text-subtle">
            <p className="text-2xl leading-snug text-fg md:text-3xl">
              Jeet Singh, aka <ArtistLink href="https://www.instagram.com/jeetzingh">JEETZINGH</ArtistLink>, is a Canadian
              musician, producer, and audio engineer currently based in British Columbia, Canada.
            </p>
            <p>
              With a deep love for the entire music creation process, from the first spark of inspiration to the final
              master, Jeet thrives in wearing multiple hats: music producer, recording engineer, and mixing engineer.
            </p>
            <p>
              Jeet has collaborated with a diverse range of artists, from local talents to international stars. His work
              spans various genres, including pop, hip-hop, afrobeats, latin, and R&amp;B. He has a talent for blending
              different styles and influences, creating luscious soundscapes that resonate with listeners. Jeet served as a
              recording engineer at <ArtistLink href="https://www.instagram.com/capitalwavestudio">Capital Wave Studio</ArtistLink>,
              where he recorded and mixed hundreds of tracks. Jeet has been commended for his blazing speed, immaculate
              attention to detail, and ability to provide quality music as a recording engineer and has worked closely with
              artists such as{' '}
              <ArtistLink href="https://www.instagram.com/oliviahahnofficial">Olivia Hahn</ArtistLink>,{' '}
              <ArtistLink href="https://www.instagram.com/fromyoursabani">FromYoursAbani</ArtistLink>, and{' '}
              <ArtistLink href="https://www.instagram.com/c.c.official">Cerbeus</ArtistLink>.
            </p>
            <p>
              Jeet’s approach to music is both technical and artistic, with a commitment to building workflows that are not
              only efficient but also deeply personal. Every mix, every take, and every creative decision reflects a passion
              for detail and a desire to bring out the best in every artist he works with.
            </p>
          </div>
        </div>
      </section>

      <CtaBand title="Let’s work together" />
    </>
  )
}
