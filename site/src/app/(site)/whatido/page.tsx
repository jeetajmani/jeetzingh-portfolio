import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import PageHeader from '@/components/sections/PageHeader'
import CtaBand from '@/components/sections/CtaBand'
import SitePhoto from '@/components/sections/SitePhoto'
import { getSiteImages } from '@/sanity/queries'
import { services } from '@/lib/services'

export const metadata: Metadata = {
  title: 'What I do | JEETZINGH',
  description: 'Production, recording and mixing with JEETZINGH: from the first idea to the finished record.',
}

export default async function ServicesPage() {
  const images = await getSiteImages()

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="What I do"
        intro="I welcome collaborators across all musical genres. I am always eager to work on new ideas, here are the skills that I bring to the table."
      />

      <section className="border-b border-line">
        <div className="container mx-auto grid gap-x-10 gap-y-14 px-4 pt-8 pb-16 lg:grid-cols-3 md:px-8 md:pt-12 md:pb-24">
          {services.map((service) => (
            <article
              key={service.slug}
              id={service.slug}
              className="@container flex scroll-mt-24 flex-col gap-5"
            >
              <h2
                className="font-black uppercase leading-[0.9]"
                // Up to 3.25rem, shrinking with the column so the longest name, PRODUCTION, always fits on one line.
                // All three share the size.
                style={{ fontStretch: '75%', fontSize: 'min(3.25rem, 13.5cqi)' }}
              >
                {service.name}
              </h2>
              {/* Managed in /admin → Site images → What I do page (gray box until a photo is added) */}
              <div className="photo-finish">
                <SitePhoto
                  photo={images[service.slug]}
                  fallbackAlt={`${service.name} session`}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  ratio="landscape"
                />
              </div>
              <div className="border-t-2 border-fg" />
              <p className="leading-relaxed text-subtle">{service.text}</p>
              <ul className="flex flex-col gap-2.5">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/contact"
                className="group mt-auto inline-flex min-h-11 items-center gap-2 self-start font-semibold text-brand-text"
              >
                Let’s work
                <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  )
}
