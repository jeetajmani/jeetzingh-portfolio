'use client'

import { useForm, ValidationError } from '@formspree/react'
import { ArrowRight, Check, ChevronDown } from 'lucide-react'

const fieldClass =
  'w-full border border-line bg-surface px-4 py-3 text-fg placeholder:text-subtle/70 transition-colors focus:border-brand focus:outline-none'
const labelClass = 'mb-2 block text-sm font-semibold uppercase tracking-[0.08em]'
const errorClass = 'mt-1.5 text-sm text-red-600 dark:text-red-400'

export default function ContactForm() {
  const [state, handleSubmit] = useForm('mqapypqe')

  if (state.succeeded) {
    return (
      <div className="flex flex-col items-start gap-4 border-2 border-fg p-8">
        <span className="inline-flex h-12 w-12 items-center justify-center bg-brand text-brand-ink">
          <Check size={24} aria-hidden="true" />
        </span>
        <h2 className="text-4xl font-black uppercase" style={{ fontStretch: '75%' }}>Message sent</h2>
        <p className="text-lg text-subtle">Thanks for reaching out. I’ll be in touch soon to talk about the song.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>Name</label>
          <input id="name" name="name" type="text" autoComplete="name" required className={fieldClass} />
          <ValidationError prefix="Name" field="name" errors={state.errors} className={errorClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className={fieldClass} />
          <ValidationError prefix="Email" field="email" errors={state.errors} className={errorClass} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="service" className={labelClass}>What are we working on?</label>
          {/* Own chevron: the browser's arrow sits flush against the edge and ignores the field's padding. */}
          <div className="relative">
            <select id="service" name="service" required defaultValue="" className={`${fieldClass} cursor-pointer appearance-none pr-11`}>
              <option value="" disabled>Choose one</option>
              <option value="mixing">Mixing</option>
              <option value="recording">Recording</option>
              <option value="production">Production</option>
              <option value="multiple">More than one</option>
              <option value="other">Something else</option>
            </select>
            <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-subtle" />
          </div>
          <ValidationError prefix="Service" field="service" errors={state.errors} className={errorClass} />
        </div>
        <div>
          <label htmlFor="link" className={labelClass}>
            Link to your music <span className="font-normal normal-case tracking-normal text-subtle">(optional)</span>
          </label>
          <input id="link" name="link" type="url" placeholder="https://" className={fieldClass} />
          <ValidationError prefix="Link" field="link" errors={state.errors} className={errorClass} />
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>Tell me about the project</label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          placeholder="Song, genre, number of tracks, timeline…"
          className={fieldClass}
        />
        <ValidationError prefix="Message" field="message" errors={state.errors} className={errorClass} />
      </div>

      <button
        type="submit"
        disabled={state.submitting}
        className="inline-flex min-h-[52px] cursor-pointer items-center gap-2.5 self-start bg-brand px-7 font-semibold text-brand-ink transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {state.submitting ? 'Sending…' : 'Send it over'}
        {!state.submitting && <ArrowRight size={18} aria-hidden="true" />}
      </button>
    </form>
  )
}
