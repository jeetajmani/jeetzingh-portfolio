import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { fitCqi, textEm } from '@/lib/fitText'

// Full-width accent band that closes a page with an invitation to work together.
export default function CtaBand({
  title = 'Got a record in progress?',
  text = 'Send me a demo or a reference, with a few notes about your vision for the song.',
}: {
  title?: string
  text?: string
}) {
  return (
    <section className="bg-brand text-brand-ink">
      <div className="container mx-auto flex flex-col items-start gap-6 px-4 py-16 md:px-8 md:py-20">
        {/* The heading stays on one line: it shrinks (in container units) when the full size wouldn't fit. */}
        <div className="@container w-full">
          <h2
            className="optical-left whitespace-nowrap font-black uppercase leading-[0.9]"
            style={{
              fontStretch: '68%',
              fontSize: `min(clamp(2.75rem, 7vw, 5.5rem), ${fitCqi(textEm(title))}cqi)`,
            }}
          >
            {title}
          </h2>
        </div>
        <p className="max-w-3xl text-lg leading-relaxed md:text-xl">{text}</p>
        <Link
          href="/contact"
          className="mt-2 inline-flex min-h-[52px] items-center gap-2.5 bg-brand-ink px-7 font-semibold text-white transition-opacity hover:opacity-85"
        >
          Let’s work
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
