import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import SitePhoto from '@/components/sections/SitePhoto'
import type { SitePhoto as Photo } from '@/sanity/queries'

// Homepage: a short hello with a photo, leading to the About page.
export default function Intro({ photo }: { photo: Photo }) {
  return (
    <section aria-labelledby="intro" className="border-b border-line">
      <div className="container mx-auto flex flex-wrap items-center gap-14 px-4 py-20 md:px-8 md:py-28">
        <figure className="m-0 w-full max-w-[420px] flex-[1_1_300px] pr-4 pb-4">
          {/* Managed in /admin → Site images → Homepage intro photo (falls back to the About page photo) */}
          <SitePhoto
            photo={photo}
            fallbackSrc="/images/jeetzingh-profile.jpg"
            fallbackAlt="Jeet working at a studio desk in front of monitors and speakers"
            sizes="(max-width: 768px) 100vw, 420px"
            className="object-[60%_center] shadow-[16px_16px_0_var(--color-brand)]"
          />
        </figure>

        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-text">Behind the music</p>
          <h2
            id="intro"
            className="optical-left font-black uppercase leading-[0.86] text-[clamp(3rem,8vw,6.5rem)]"
            style={{ fontStretch: '68%' }}
          >
            <span className="hero-word">I’m Jeet</span>
          </h2>
          <p className="max-w-2xl text-xl leading-relaxed text-subtle md:text-2xl">
            I make records with artists, from the first spark of an idea to the final master. Producer, recording engineer
            and mix engineer: I wear all three hats, so your song has one person caring about it the whole way through.
          </p>
          <Link href="/about" className="group inline-flex min-h-11 items-center gap-2 self-start font-semibold text-brand-text">
            More about me
            <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
