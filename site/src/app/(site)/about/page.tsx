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
              I’m Jeet Singh, aka <ArtistLink href="https://www.instagram.com/jeetzingh">JEETZINGH</ArtistLink>, a Canadian
              musician, producer, and audio engineer based in British Columbia.
            </p>
            <p>
              I love the entire music creation process, from the first spark of inspiration to the final master, so I wear
              all three hats: music producer, recording engineer, and mixing engineer.
            </p>
            <p>
              In 2026, I graduated from Georgia Tech with a{' '}
              <ArtistLink href="https://music.gatech.edu/master-science-music-technology">
                Master’s in Music Technology
              </ArtistLink>
              . It’s led me to build my own music software and hardware tools, and to use technology in unorthodox ways in
              the studio and in live shows. It also means I’m comfortable finding my way around the technical side of any
              studio. Prior to that, I studied{' '}
              <ArtistLink href="https://www.uvic.ca/finearts/music/undergrad/programs/mtech/index.php">
                Music &amp; Computer Science
              </ArtistLink>{' '}
              at the University of Victoria.
            </p>
            <p>
              I’ve collaborated with a diverse range of artists, from local talents to international stars, across pop,
              hip-hop, afrobeats, latin, and R&amp;B. I love blending different styles and influences to create luscious
              soundscapes that resonate with listeners.
            </p>
            <p>
              As a recording engineer at{' '}
              <ArtistLink href="https://www.instagram.com/capitalwavestudio">Capital Wave Studio</ArtistLink>, I recorded
              and mixed hundreds of tracks. Artists know me for working fast without missing a detail, and I’ve worked
              closely with artists such as{' '}
              <ArtistLink href="https://www.instagram.com/oliviahahnofficial">Olivia Hahn</ArtistLink>,{' '}
              <ArtistLink href="https://www.instagram.com/fromyoursabani">FromYoursAbani</ArtistLink>, and{' '}
              <ArtistLink href="https://www.instagram.com/c.c.official">Cerbeus</ArtistLink>.
            </p>
            {/* <p>
              I produced Wi$hlist for Olivia Hahn after a silly conversation we had at the end of one of our sessions. I
              suggested she should make a Christmas song, and her response was, “Yes, but only if you can dance to it.”
              That sparked the inspiration to make something neither of us would have ever made before.
            </p> */}
          </div>
        </div>
      </section>

      <CtaBand title="Let’s work together" />
    </>
  )
}
