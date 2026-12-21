import SitePhoto from '@/components/sections/SitePhoto'
import PulseLink from './PulseLink'
import { getSiteImages } from '@/sanity/queries'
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

// Four-point star used for the twinkles on the "Hear my work" button.
function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z" />
    </svg>
  )
}

export default async function Hero() {
  const { hero } = await getSiteImages()

  return (
    <>
      <section className="bg-bg text-fg">
        <div className="container mx-auto flex flex-wrap items-stretch gap-14 px-4 pt-8 pb-14 md:px-8 lg:min-h-[calc(100vh-4rem-5rem)]">
          {/* Services + pitch. The column is a size container so the words scale to fit it and never collide with the photo. */}
          <div className="@container flex min-w-0 flex-[999_1_520px] flex-col gap-[var(--hero-gap)] [--hero-gap:2.5rem] md:[--hero-gap:3rem]">
            <h1
              className="m-0 -mb-[0.13em] flex flex-col items-start font-black uppercase leading-[0.86] tracking-[-0.01em]"
              style={{ fontSize: '18cqi', fontStretch: '68%' }}
            >
              {services.map((service) => (
                <span key={service} className="hero-word optical-left whitespace-nowrap">
                  {service}
                </span>
              ))}
            </h1>

            {/* Headline, pitch and buttons share one gap (--hero-gap). The headline and pitch have negative margins that cancel their
                line-height padding so the gaps look equal, not just measure equal. Spare height on tall screens
                goes below the buttons. */}
            <div className="flex max-w-[540px] flex-col gap-[var(--hero-gap)]">
              <p className="-my-[0.3125em] text-lg leading-relaxed text-subtle md:text-xl">
                Independent producer and recording & mixing engineer. I strive to help artists across genres develop their sound and bring their records to life.
              </p>
              <div className="flex flex-wrap gap-3">
                <PulseLink
                  href="/mywork"
                  className="inline-flex min-h-[52px] items-center gap-2.5 bg-brand px-6 font-semibold text-brand-ink transition-opacity hover:opacity-85"
                >
                  <span aria-hidden="true" className="cta-shine" />
                  <Sparkle className="cta-sparkle cta-sparkle--1" />
                  <Sparkle className="cta-sparkle cta-sparkle--2" />
                  <span>Hear my work</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </PulseLink>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[52px] items-center border-2 border-fg px-5 font-semibold text-fg transition-colors hover:bg-fg hover:text-bg"
                >
                  Let’s work together
                </Link>
              </div>
            </div>
          </div>

          {/* Portrait */}
          <figure className="m-0 max-w-[520px] flex-[1_1_360px] self-center">
            {/* Managed in /admin → Site images → Homepage portrait */}
            <SitePhoto
              photo={hero}
              fallbackSrc="/images/profile-2026.jpg"
              fallbackAlt="Jeet producing at his studio desk with headphones on"
              priority
              sizes="(max-width: 768px) 100vw, 520px"
              className="object-[62%_center] shadow-[16px_16px_0_var(--color-brand)]"
            />
          </figure>
        </div>
      </section>

      <section aria-label="Selected credits" className="border-y border-line bg-bg text-fg">
        <div
          className="container mx-auto flex flex-wrap items-center gap-x-8 gap-y-2.5 px-4 py-5 text-xl font-bold uppercase md:px-8"
          style={{ fontStretch: '80%' }}
        >
          <span className="text-xs font-medium tracking-[0.16em] text-subtle" style={{ fontStretch: '100%' }}>
            Artists I’ve worked with
          </span>
          {credits.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </section>
    </>
  )
}
