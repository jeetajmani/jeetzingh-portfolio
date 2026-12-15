import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const services = [
  {
    name: 'Mixing',
    text: 'Send your stems and get back a mix that’s balanced, punchy and ready to release, with the vocal sitting right where it should.',
    includes: ['Vocal-forward mixing', 'Vocal tuning & editing in Melodyne', 'Mastering available', 'Fully remote, from anywhere'],
  },
  {
    name: 'Recording',
    text: 'Fast, focused vocal sessions in Pro Tools. Clean takes, comped and edited so the performance comes through.',
    includes: ['Vocal tracking & comping', 'Vocal editing & tuning', 'Organized, labelled session files', 'In-person sessions in Atlanta'],
  },
  {
    name: 'Production',
    text: 'From a first idea to a finished record. Original production across Pop, R&B, Hip-Hop, Afrobeats and Latin.',
    includes: ['Original beats & arrangements', 'Co-production with artists', 'Built in FL Studio', 'Produce, record and mix in one place'],
  },
]

const steps = [
  { title: 'Reach out', text: 'Send a rough, a reference or just an idea through the contact form.' },
  { title: 'Get a quote', text: 'I reply with a quote and timeline based on what the song needs.' },
  { title: 'We build it', text: 'I record, produce or mix, and we refine it together with revisions.' },
  { title: 'Release-ready', text: 'You get final files, ready for distribution.' },
]

export default function Services() {
  return (
    <section id="services" className="scroll-mt-16 border-b border-line">
      <div className="container mx-auto px-4 py-20 md:px-8 md:py-28">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <h2
            className="optical-left font-black uppercase leading-[0.86] text-[clamp(3.5rem,9vw,7.5rem)]"
            style={{ fontStretch: '68%' }}
          >
            Services
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-subtle">
            Every project is different, so there are no set rates. Tell me what you need and I’ll put together a quote.
          </p>
        </div>

        <div className="grid gap-x-10 gap-y-14 md:grid-cols-3">
          {services.map((service) => (
            <article key={service.name} className="flex flex-col gap-5 border-t-2 border-fg pt-6">
              <h3 className="text-4xl font-black uppercase" style={{ fontStretch: '75%' }}>
                {service.name}
              </h3>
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
                Request a quote
                <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-24">
          <h3 className="mb-8 text-sm font-semibold uppercase tracking-[0.16em] text-subtle">How it works</h3>
          <ol className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-3 bg-bg p-6">
                <span className="text-sm font-semibold text-brand-text">Step {i + 1}</span>
                <span className="text-2xl font-black uppercase" style={{ fontStretch: '75%' }}>{step.title}</span>
                <span className="leading-relaxed text-subtle">{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
