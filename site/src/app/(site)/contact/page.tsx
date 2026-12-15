import type { Metadata } from 'next'
import PageHeader from '@/components/sections/PageHeader'
import ContactForm from '@/components/contact/ContactForm'
import SocialLinks from '@/components/layout/SocialLinks'

export const metadata: Metadata = {
  title: 'Request a quote | JEETZINGH',
  description: 'Tell JEETZINGH about your project and get a quote for mixing, recording or production.',
}

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let’s talk"
        intro="Mixing, recording or production: tell me about your song and what it needs, and I’ll get back to you with a quote."
      />

      <section>
        <div className="container mx-auto flex flex-wrap gap-14 px-4 py-16 md:px-8 md:py-24">
          <div className="min-w-0 flex-[999_1_560px]">
            <ContactForm />
          </div>

          <aside className="flex flex-[1_1_280px] flex-col gap-10 lg:max-w-sm">
            <div className="flex flex-col gap-3 border-t-2 border-fg pt-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">Based in</h2>
              <p className="text-3xl font-black uppercase" style={{ fontStretch: '75%' }}>Atlanta, GA</p>
              <p className="text-subtle">In-person sessions in Atlanta. Mixing and production work with artists anywhere.</p>
            </div>
            <div className="flex flex-col gap-4 border-t-2 border-fg pt-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">Follow</h2>
              <SocialLinks />
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
