import type { Metadata } from 'next'
import PageHeader from '@/components/sections/PageHeader'
import ContactForm from '@/components/contact/ContactForm'
import SocialLinks from '@/components/layout/SocialLinks'

export const metadata: Metadata = {
  title: 'Let’s work | JEETZINGH',
  description: 'Tell JEETZINGH about your song and let’s make the record together.',
}

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let’s talk"
        intro="Tell me about your idea. No pressure. Let's discuss your vision, where it is now and where you want it to go. I’ll get back to you so we can talk it through."
      />

      <section>
        <div className="container mx-auto flex flex-wrap gap-14 px-4 py-16 md:px-8 md:py-24">
          <div className="min-w-0 flex-[999_1_560px]">
            <ContactForm />
          </div>

          <aside className="flex flex-[1_1_280px] flex-col gap-10 lg:max-w-sm">
            <div className="flex flex-col gap-4 border-t-2 border-fg pt-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">Connect with me!</h2>
              <SocialLinks />
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
