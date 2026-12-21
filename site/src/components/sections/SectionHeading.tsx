import type { ReactNode } from 'react'

// Homepage section title: small accent label, then a big condensed heading in the hero's style (with its hover
// sweep). `aside` sits to the right on wide screens, e.g. a short intro or a link.
export default function SectionHeading({ eyebrow, title, aside }: { eyebrow: string; title: string; aside?: ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-14">
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-text">{eyebrow}</p>
        <h2
          className="optical-left font-black uppercase leading-[0.86] text-[clamp(3rem,8vw,6.5rem)]"
          style={{ fontStretch: '68%' }}
        >
          <span className="hero-word">{title}</span>
        </h2>
      </div>
      {aside}
    </div>
  )
}
