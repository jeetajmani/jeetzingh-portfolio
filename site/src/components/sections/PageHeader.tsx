// Big condensed page title in the hero's style, used at the top of every inner page.
export default function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string
  title: string
  intro?: string
}) {
  return (
    <header className="border-b border-line">
      <div className="container mx-auto flex flex-col gap-6 px-4 pt-14 pb-12 md:px-8 md:pt-20 md:pb-16">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-text">{eyebrow}</p>
        <h1
          className="optical-left font-black uppercase leading-[0.86] tracking-[-0.01em] text-[clamp(4rem,12vw,10rem)]"
          style={{ fontStretch: '68%' }}
        >
          <span className="hero-word">{title}</span>
        </h1>
        {intro && <p className="max-w-2xl text-lg leading-relaxed text-subtle md:text-xl">{intro}</p>}
      </div>
    </header>
  )
}
