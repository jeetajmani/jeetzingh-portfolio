import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import SectionHeading from '@/components/sections/SectionHeading'
import { services } from '@/lib/services'

// Homepage: the three things Jeet does, one line each, each linking to its part of /whatido.
export default function WhatIDo() {
  return (
    <section aria-labelledby="what-i-do" className="border-b border-line">
      <div className="container mx-auto px-4 py-20 md:px-8 md:py-28">
        <SectionHeading eyebrow="What I do" title="Making records" />
        <ul id="what-i-do" className="border-t border-line">
          {services.map((service) => (
            <li key={service.slug} className="border-b border-line">
              <Link
                href={`/whatido#${service.slug}`}
                className="group flex items-center gap-6 py-7 transition-colors hover:bg-surface md:px-4 md:py-9"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-center md:gap-10">
                  <span
                    className="text-4xl font-black uppercase transition-colors group-hover:text-brand-text md:w-[22rem] md:shrink-0 md:text-5xl"
                    style={{ fontStretch: '72%' }}
                  >
                    {service.name}
                  </span>
                  <span className="text-lg leading-relaxed text-subtle">{service.short}</span>
                </span>
                <ArrowUpRight
                  size={28}
                  aria-hidden="true"
                  className="shrink-0 text-brand-text transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/whatido" className="group mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-text">
          How we’ll work together
          <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  )
}
