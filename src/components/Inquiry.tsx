import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Mail, MapPin, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { brand, inquiry, sponsorPackages } from '../data/showData'
import { Reveal, SectionEyebrow } from './Reveal'
import { SuccessCheck } from './SuccessCheck'

export type InquiryTab = 'sponsor' | 'guest' | 'press'

type Field = {
  name: string
  label: string
  type: 'text' | 'email' | 'select' | 'textarea' | 'date' | 'url'
  required?: boolean
  options?: string[]
  placeholder?: string
  half?: boolean
}

const tabs: { id: InquiryTab; label: string }[] = [
  { id: 'sponsor', label: 'Brand Sponsorship' },
  { id: 'guest', label: 'Pitch a Guest' },
  { id: 'press', label: 'Press & Speaking' },
]

const forms: Record<InquiryTab, { intro: string; submit: string; fields: Field[] }> = {
  sponsor: {
    intro: 'Tell us about your brand and goals — we’ll reply with the full deck and available slots.',
    submit: 'Request Sponsorship Deck',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, half: true, placeholder: 'e.g. Aarav Mehta' },
      { name: 'company', label: 'Brand / Company', type: 'text', required: true, half: true, placeholder: 'e.g. Apollo Diagnostics / Agency' },
      { name: 'email', label: 'Work email', type: 'email', required: true, half: true, placeholder: 'name@company.com' },
      { name: 'budget', label: 'Campaign budget', type: 'select', required: true, half: true, options: inquiry.budgets },
      { name: 'package', label: 'Package of interest', type: 'select', options: [...sponsorPackages.map((p) => p.title), 'Custom / Not sure'] },
      { name: 'message', label: 'Campaign goals', type: 'textarea', required: true, placeholder: 'Launch timing, target audience, KPIs…' },
    ],
  },
  guest: {
    intro: 'We look for lived experience, expertise and a story India hasn’t heard yet.',
    submit: 'Submit Guest Pitch',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, half: true, placeholder: 'e.g. Priya Sharma' },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true, placeholder: 'name@example.com' },
      { name: 'guest', label: 'Proposed guest', type: 'text', required: true, half: true, placeholder: 'e.g. Dr. Vikram Sen, Strategic Analyst' },
      { name: 'link', label: 'Profile / work link', type: 'url', half: true, placeholder: 'https://linkedin.com/in/…' },
      { name: 'message', label: 'Why this guest, why now?', type: 'textarea', required: true, placeholder: 'Their story, expertise and the conversation you imagine…' },
    ],
  },
  press: {
    intro: 'Keynotes, panel moderation, event anchoring and media interviews.',
    submit: 'Send Request',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, half: true, placeholder: 'e.g. Rohan Kapoor' },
      { name: 'org', label: 'Organisation / Publication', type: 'text', required: true, half: true, placeholder: 'e.g. IIM Lucknow / Dainik Jagran' },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true, placeholder: 'name@organisation.com' },
      { name: 'eventType', label: 'Request type', type: 'select', required: true, half: true, options: inquiry.pressTypes },
      { name: 'date', label: 'Event date (optional)', type: 'date' },
      { name: 'message', label: 'Details', type: 'textarea', required: true, placeholder: 'Event, audience, format, location…' },
    ],
  },
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const inputCls =
  'w-full min-w-0 rounded-xl border bg-obsidian/70 px-4 py-3 text-base text-ink placeholder:text-white/30 transition focus:outline-none sm:text-sm'

export function Inquiry({ tab, onTab }: { tab: InquiryTab; onTab: (t: InquiryTab) => void }) {
  const [values, setValues] = useState<Record<InquiryTab, Record<string, string>>>({ sponsor: {}, guest: {}, press: {} })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState<Record<InquiryTab, boolean>>({ sponsor: false, guest: false, press: false })

  const form = forms[tab]
  const v = values[tab]

  const set = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [tab]: { ...prev[tab], [name]: value } }))
    if (errors[name]) setErrors(({ [name]: _removed, ...rest }) => rest)
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    for (const f of form.fields) {
      const val = (v[f.name] ?? '').trim()
      if (f.required && !val) errs[f.name] = 'This field is required.'
      else if (f.type === 'email' && val && !emailRe.test(val)) errs[f.name] = 'Please enter a valid email address.'
      else if (f.type === 'url' && val && !/^https?:\/\/\S+\.\S+/.test(val)) errs[f.name] = 'Please enter a full link starting with https://'
      else if (f.type === 'textarea' && val && val.length < 20) errs[f.name] = 'A little more detail please (20+ characters).'
    }
    return errs
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length) {
      const first = form.fields.find((f) => errs[f.name])
      if (first) document.getElementById(`inq-${tab}-${first.name}`)?.focus()
      return
    }
    // REPLACE: connect to Formspree / Web3Forms / your CRM endpoint here.
    setSent((s) => ({ ...s, [tab]: true }))
  }

  const reset = () => {
    setValues((prev) => ({ ...prev, [tab]: {} }))
    setSent((s) => ({ ...s, [tab]: false }))
    setErrors({})
  }

  return (
    <section id="inquiry" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-20 sm:scroll-mt-24 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute left-1/3 top-10 size-[420px] rounded-full bg-gold/5 blur-[130px]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="min-w-0">
          <SectionEyebrow>Work With Us</SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Let’s build something <span className="italic text-gold">India remembers.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Brand partnerships, guest pitches, speaking and press — every message is read by the team personally.
          </p>

          <ul className="mt-10 space-y-5">
            <li className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-charcoal text-gold">
                <MapPin className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">{brand.location}</span>
                <span className="block text-sm text-muted">{inquiry.headquarters}</span>
              </span>
            </li>
            <li className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-charcoal text-gold">
                <Clock className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">24-hour response</span>
                <span className="block text-sm text-muted">{inquiry.responsePromise}</span>
              </span>
            </li>
            <li className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-charcoal text-gold">
                <Mail className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">Business email</span>
                <a href={`mailto:${brand.email}`} className="block break-all text-sm text-gold underline-offset-4 hover:underline">
                  {brand.email}
                </a>
              </span>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={0.1} className="min-w-0">
          <div className="rounded-3xl border border-white/10 bg-charcoal p-4 sm:p-8">
            <div role="tablist" aria-label="Inquiry type" className="grid grid-cols-3 gap-1 rounded-2xl bg-obsidian/70 p-1">
              {tabs.map((t) => {
                const active = tab === t.id
                return (
                  <button
                    key={t.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => {
                      onTab(t.id)
                      setErrors({})
                    }}
                    className={`relative z-10 rounded-xl px-2 py-2.5 text-[11px] font-semibold leading-tight transition-colors sm:text-sm ${
                      active ? 'text-white' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="inquiry-tab-pill"
                        className="absolute inset-0 -z-10 rounded-xl bg-crimson"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    {t.label}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {sent[tab] ? (
                <motion.div
                  key={`${tab}-sent`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="flex flex-col items-center px-2 py-14 text-center"
                  role="status"
                >
                  <SuccessCheck />
                  <h3 className="mt-6 font-serif text-2xl font-bold text-ink">Thank you — your details look great.</h3>
                  <p className="mt-2 max-w-sm text-sm text-muted">
                    This site is in preview, so the form doesn’t deliver messages yet. To reach the team today, email{' '}
                    <a href={`mailto:${brand.email}`} className="text-gold hover:underline">
                      {brand.email}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="mt-6 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-ink hover:border-gold hover:text-gold"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key={tab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={submit}
                  noValidate
                  className="mt-6"
                >
                  <p className="text-sm text-muted">{form.intro}</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {form.fields.map((f) => {
                      const id = `inq-${tab}-${f.name}`
                      const err = errors[f.name]
                      const border = err ? 'border-crimson-hover focus:border-crimson-hover' : 'border-white/10 focus:border-gold/60'
                      return (
                        <div key={f.name} className={`min-w-0 ${f.half ? '' : 'sm:col-span-2'}`}>
                          <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink/80">
                            {f.label}
                            {f.required && <span className="text-crimson-hover"> *</span>}
                          </label>
                          {f.type === 'select' ? (
                            <select
                              id={id}
                              value={v[f.name] ?? ''}
                              onChange={(e) => set(f.name, e.target.value)}
                              aria-invalid={!!err}
                              aria-describedby={err ? `${id}-err` : undefined}
                              className={`${inputCls} ${border} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23a1a1aa' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[position:right_1rem_center] bg-no-repeat pr-10 ${
                                v[f.name] ? '' : 'text-white/40'
                              }`}
                            >
                              <option value="" disabled>
                                Select…
                              </option>
                              {f.options!.map((o) => (
                                <option key={o} value={o} className="bg-charcoal text-ink">
                                  {o}
                                </option>
                              ))}
                            </select>
                          ) : f.type === 'textarea' ? (
                            <textarea
                              id={id}
                              rows={4}
                              value={v[f.name] ?? ''}
                              onChange={(e) => set(f.name, e.target.value)}
                              placeholder={f.placeholder}
                              aria-invalid={!!err}
                              aria-describedby={err ? `${id}-err` : undefined}
                              className={`${inputCls} ${border} resize-y`}
                            />
                          ) : (
                            <input
                              id={id}
                              type={f.type}
                              value={v[f.name] ?? ''}
                              onChange={(e) => set(f.name, e.target.value)}
                              placeholder={f.placeholder}
                              autoComplete={f.type === 'email' ? 'email' : f.name === 'name' ? 'name' : undefined}
                              aria-invalid={!!err}
                              aria-describedby={err ? `${id}-err` : undefined}
                              className={`${inputCls} ${border} [color-scheme:dark]`}
                            />
                          )}
                          {err && (
                            <p id={`${id}-err`} className="mt-1.5 text-xs text-crimson-hover">
                              {err}
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  <button
                    type="submit"
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-crimson px-6 py-4 text-base font-semibold text-white shadow-[0_12px_40px_-12px_rgba(200,16,46,0.9)] transition hover:bg-crimson-hover sm:w-auto sm:text-sm"
                  >
                    {form.submit} <Send className="size-4" />
                  </button>
                  <p className="mt-4 text-xs leading-relaxed text-white/45">
                    Preview mode: this form isn’t connected to an inbox yet. For a guaranteed reply, email{' '}
                    <a href={`mailto:${brand.email}`} className="font-semibold text-gold underline-offset-4 hover:underline">
                      {brand.email}
                    </a>{' '}
                    directly.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
