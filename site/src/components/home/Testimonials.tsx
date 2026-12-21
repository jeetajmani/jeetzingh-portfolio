import SectionHeading from '@/components/sections/SectionHeading'
import type { Testimonial } from '@/sanity/queries'

// Homepage: what artists say, from /admin → Testimonials. Not shown at all until there's at least one.
export default function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null
  const cols = items.length === 1 ? '' : items.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'

  return (
    <section aria-labelledby="testimonials" className="border-b border-line">
      <div className="container mx-auto px-4 py-20 md:px-8 md:py-28">
        <SectionHeading eyebrow="Artists & collaborators" title="Good words" />
        <ul id="testimonials" className={`grid gap-px overflow-hidden border border-line bg-line ${cols}`}>
          {items.map((t) => (
            <li key={t._id} className="bg-bg">
              <figure className={`m-0 flex h-full flex-col gap-6 p-8 md:p-10 ${items.length === 1 ? 'max-w-4xl' : ''}`}>
                <span aria-hidden="true" className="h-10 text-7xl font-black leading-none text-brand-text">
                  “
                </span>
                <blockquote className="m-0 flex-1 text-xl leading-snug md:text-2xl">{t.quote}</blockquote>
                <figcaption className="flex flex-col gap-1">
                  {t.link ? (
                    <a
                      href={t.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="self-start font-bold uppercase underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-text"
                    >
                      {t.name}
                    </a>
                  ) : (
                    <span className="font-bold uppercase">{t.name}</span>
                  )}
                  {t.detail && <span className="text-sm text-subtle">{t.detail}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
