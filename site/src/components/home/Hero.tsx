import SitePhoto from '@/components/sections/SitePhoto'
import PulseLink from './PulseLink'
import { getSiteImages } from '@/sanity/queries'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const services = ['Mixing', 'Recording', 'Production']

// Each name opens the artist's YouTube channel in a new tab. (StarGyalDija only has YouTube's auto-made
// "Topic" music channel.) "and more..." goes to the full list on My Work.
const credits = [
  { name: 'Olivia Hahn', href: 'https://www.youtube.com/channel/UCqaaLsEceQUNj3X7NQiMuyA' },
  { name: 'FromYoursAbani', href: 'https://www.youtube.com/channel/UCHlNzmUs7tLF70UCm8lcrqQ' },
  { name: 'Cerbeus', href: 'https://www.youtube.com/@cerbeusoficial' },
  { name: 'StarGyalDija', href: 'https://www.youtube.com/channel/UClZL_7CoU7kfBhgURgVH4tQ' },
  { name: 'Aye1ne', href: 'https://www.youtube.com/@aye1ne' },
  { name: 'Giani Johal', href: 'https://www.youtube.com/@gianijohal' },
]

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
                Music is my life, and I devote my time to working closely with artists to build songs they’re actually proud of.
              </p>
              <div className="flex flex-wrap gap-3">
                <PulseLink
                  href="/mywork"
                  className="inline-flex min-h-[52px] items-center gap-2.5 bg-brand px-6 font-semibold text-brand-ink transition-opacity hover:opacity-85"
                >
                  <span aria-hidden="true" className="cta-shine" />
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
          <figure className="@container m-0 max-w-[520px] flex-[1_1_360px] self-center">
            {/* Managed in /admin → Site images → Homepage portrait */}
            <SitePhoto
              photo={hero}
              fallbackSrc="/images/profile-2026.jpg"
              fallbackAlt="Jeet producing at his studio desk with headphones on"
              priority
              sizes="(max-width: 768px) 100vw, 520px"
              className="object-[62%_center] shadow-[16px_16px_0_var(--color-brand)]"
            />
            {/* Caption sits inside the figure so it always stays under the photo. mt-7 clears the 16px blue shadow.
                One line always: 12px, shrinking with the photo's width on very narrow phones. */}
            <figcaption
              className="mt-7 whitespace-nowrap font-medium uppercase tracking-[0.12em] text-subtle"
              style={{ fontSize: 'min(0.75rem, 3.3cqi)' }}
            >
              Independent producer and audio engineer
            </figcaption>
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
          {credits.map(({ name, href }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name} on YouTube (opens in a new tab)`}
              className="underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:text-brand-text hover:decoration-brand"
            >
              {name}
            </a>
          ))}
          <Link
            href="/mywork"
            className="underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:text-brand-text hover:decoration-brand"
          >
            and more...
          </Link>
        </div>
      </section>
    </>
  )
}
