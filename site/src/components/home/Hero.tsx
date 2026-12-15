import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const services = ['Mixing', 'Recording', 'Production']

const credits = [
  'Olivia Hahn',
  'FromYoursAbani',
  'Cerbeus',
  'StarGyalDija',
  'Aye1ne',
  'Giani Johal',
  'and more...'
]

export default function Hero() {
  return (
    <>
      <section className="bg-bg text-fg">
        <div className="container mx-auto flex flex-wrap items-stretch gap-14 px-4 pt-8 pb-14 md:px-8 lg:min-h-[calc(100vh-4rem-5rem)]">
          {/* Services + pitch. The column is a size container so the words scale to fit it and never collide with the photo. */}
          <div className="@container flex min-w-0 flex-[999_1_520px] flex-col justify-between gap-10">
            <h1
              className="m-0 flex flex-col items-start font-black uppercase leading-[0.86] tracking-[-0.01em]"
              style={{ fontSize: '18cqi', fontStretch: '68%' }}
            >
              {services.map((service) => (
                <span key={service} className="hero-word optical-left whitespace-nowrap">
                  {service}
                </span>
              ))}
            </h1>

            <div className="flex max-w-[540px] flex-col gap-6">
              <p className="m-0 text-lg leading-relaxed text-subtle md:text-xl">
                Engineer and producer for Pop, R&amp;B, Hip-Hop, Afrobeats, Latin, and more.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-[52px] items-center gap-2.5 bg-brand px-6 font-semibold text-brand-ink transition-opacity hover:opacity-85"
                >
                  Request a quote
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link
                  href="/mywork"
                  className="inline-flex min-h-[52px] items-center border-2 border-fg px-5 font-semibold text-fg transition-colors hover:bg-fg hover:text-bg"
                >
                  Hear my work
                </Link>
              </div>
            </div>
          </div>

          {/* Portrait */}
          <figure className="m-0 max-w-[520px] flex-[1_1_360px] self-center">
            <Image
              src="/images/profile-2026.jpg"
              alt="Jeet producing at his studio desk with headphones on"
              width={817}
              height={817}
              priority
              sizes="(max-width: 768px) 100vw, 520px"
              className="block aspect-[4/5] w-full object-cover object-[62%_center] shadow-[16px_16px_0_var(--color-brand)]"
            />
          </figure>
        </div>
      </section>

      <section aria-label="Selected credits" className="border-y border-line bg-bg text-fg">
        <div
          className="container mx-auto flex flex-wrap items-baseline gap-x-8 gap-y-2.5 px-4 py-5 text-xl font-bold uppercase md:px-8"
          style={{ fontStretch: '80%' }}
        >
          <span className="text-xs font-medium tracking-[0.16em] text-subtle" style={{ fontStretch: '100%' }}>
            Credits include
          </span>
          {credits.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </section>
    </>
  )
}
