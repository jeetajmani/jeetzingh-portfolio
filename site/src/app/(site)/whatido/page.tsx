import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import PageHeader from '@/components/sections/PageHeader'
import CtaBand from '@/components/sections/CtaBand'
import { services, steps } from '@/lib/services'

export const metadata: Metadata = {
  title: 'What I do | JEETZINGH',
  description: 'Production, recording and mixing with JEETZINGH: from the first idea to the finished record.',
}

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="What I do"
        intro="Every record is different, so there are no set rates. Tell me about the song and we’ll work out the rest together."
      />

      <section className="border-b border-line">
        <div className="container mx-auto grid gap-x-10 gap-y-14 px-4 py-16 md:grid-cols-3 md:px-8 md:py-24">
          {services.map((service) => (
            <article
              key={service.slug}
              id={service.slug}
              className="flex scroll-mt-24 flex-col gap-5 border-t-2 border-fg pt-6"
            >
              <h2 className="text-4xl font-black uppercase" style={{ fontStretch: '75%' }}>
                {service.name}
              </h2>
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

      <section className="border-b border-line">
        <div className="container mx-auto px-4 py-16 md:px-8 md:py-24">
          <h2 className="mb-8 text-sm font-semibold uppercase tracking-[0.16em] text-subtle">How we’ll work together</h2>
          <ol className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-3 bg-bg p-6">
                <span className="text-sm font-semibold text-brand-text">Step {i + 1}</span>
                <span className="text-2xl font-black uppercase" style={{ fontStretch: '75%' }}>
                  {step.title}
                </span>
                <span className="leading-relaxed text-subtle">{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
