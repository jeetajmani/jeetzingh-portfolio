import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

// Full-width accent band that closes a page with a quote request.
export default function CtaBand({
  title = 'Got a record in progress?',
  text = 'Tell me about the song and what it needs. I’ll get back to you with a quote.',
}: {
  title?: string
  text?: string
}) {
  return (
    <section className="bg-brand text-brand-ink">
      <div className="container mx-auto flex flex-wrap items-end justify-between gap-8 px-4 py-16 md:px-8 md:py-20">
        <div className="flex max-w-3xl flex-col gap-4">
          <h2
            className="optical-left font-black uppercase leading-[0.9] text-[clamp(2.75rem,7vw,5.5rem)]"
            style={{ fontStretch: '68%' }}
          >
            {title}
          </h2>
          <p className="text-lg leading-relaxed md:text-xl">{text}</p>
        </div>
        <Link
          href="/contact"
          className="inline-flex min-h-[52px] items-center gap-2.5 bg-brand-ink px-7 font-semibold text-white transition-opacity hover:opacity-85"
        >
          Request a quote
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
