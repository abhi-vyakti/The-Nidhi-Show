import { AnimatePresence, motion } from 'framer-motion'
import { Check, Clock, Copy, Mail, MapPin, PenLine, Send, ShieldCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { packageOptions } from '../data/brandDeals'
import { brand, FORMSPREE_ENDPOINT, inquiry, TURNSTILE_SITE_KEY } from '../data/showData'
import { formatBrief, mailtoLink, postForm } from '../lib/handoff'
import { copyText } from '../lib/scroll'
import { Reveal, SectionEyebrow } from './Reveal'
import { Honeypot, isBot, useTurnstile } from './SpamShield'
import { SuccessCheck } from './SuccessCheck'

export type InquiryTab = 'sponsor' | 'guest' | 'press'

/** Values pushed into the sponsor form from elsewhere (campaign planner, proposal links). */
export type InquiryPrefill = { nonce: number; values: Record<string, string> }

type Field = {
  name: string
  label: string
  type: 'text' | 'email' | 'select' | 'textarea' | 'date' | 'url'
  required?: boolean
  options?: string[]
  placeholder?: string
  half?: boolean
}

type FormConfig = {
  label: string
  intro: string
  /** Button label when there is no backend: the form prepares a brief for hand-off. */
  prepare: string
  /** Button label when FORMSPREE_ENDPOINT is configured. */
  send: string
  briefTitle: string
  subject: (v: Record<string, string>) => string
  fields: Field[]
}

const tabs: InquiryTab[] = ['sponsor', 'guest', 'press']

const forms: Record<InquiryTab, FormConfig> = {
  sponsor: {
    label: 'Brand Sponsorship',
    intro: 'Tell us about your brand and goals — we’ll reply with the full deck and available slots.',
    prepare: 'Prepare Sponsorship Brief',
    send: 'Send Sponsorship Brief',
    briefTitle: 'Brand Sponsorship Brief — The Nidhi Show',
    subject: (v) => `Sponsorship Brief — ${v.company || 'New brand'}`,
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, half: true, placeholder: 'e.g. Aarav Mehta' },
      { name: 'company', label: 'Brand / Company', type: 'text', required: true, half: true, placeholder: 'e.g. Apollo Diagnostics / Agency' },
      { name: 'email', label: 'Work email', type: 'email', required: true, half: true, placeholder: 'name@company.com' },
      { name: 'budget', label: 'Campaign budget', type: 'select', required: true, half: true, options: inquiry.budgets },
      { name: 'package', label: 'Package of interest', type: 'select', options: packageOptions },
      { name: 'message', label: 'Campaign goals', type: 'textarea', required: true, placeholder: 'Launch timing, target audience, KPIs…' },
    ],
  },
  guest: {
    label: 'Pitch a Guest',
    intro: 'We look for lived experience, expertise and a story India hasn’t heard yet.',
    prepare: 'Prepare Guest Pitch',
    send: 'Send Guest Pitch',
    briefTitle: 'Guest Pitch — The Nidhi Show',
    subject: (v) => `Guest Pitch — ${v.guest || 'Proposed guest'}`,
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, half: true, placeholder: 'e.g. Priya Sharma' },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true, placeholder: 'name@example.com' },
      { name: 'guest', label: 'Proposed guest', type: 'text', required: true, half: true, placeholder: 'e.g. Dr. Vikram Sen, Strategic Analyst' },
      { name: 'link', label: 'Profile / work link', type: 'url', half: true, placeholder: 'https://linkedin.com/in/…' },
      { name: 'message', label: 'Why this guest, why now?', type: 'textarea', required: true, placeholder: 'Their story, expertise and the conversation you imagine…' },
    ],
  },
  press: {
    label: 'Press & Speaking',
    intro: 'Keynotes, panel moderation, event anchoring and media interviews.',
    prepare: 'Prepare Request',
    send: 'Send Request',
    briefTitle: 'Press & Speaking Request — Nidhi Vasandani',
    subject: (v) => `Press / Speaking Request — ${v.org || 'New request'}`,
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
  'min-h-12 w-full min-w-0 rounded-xl border bg-obsidian/70 px-4 py-3 text-base text-ink placeholder:text-white/30 transition focus:outline-none sm:text-sm'

type Status = 'idle' | 'verifying' | 'sending' | 'sent' | 'brief'

export function Inquiry({ tab, onTab, prefill }: { tab: InquiryTab; onTab: (t: InquiryTab) => void; prefill?: InquiryPrefill | null }) {
  const [values, setValues] = useState<Record<InquiryTab, Record<string, string>>>({ sponsor: {}, guest: {}, press: {} })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Record<InquiryTab, Status>>({ sponsor: 'idle', guest: 'idle', press: 'idle' })
  const [copied, setCopied] = useState(false)

  // Apply a prefill once per nonce: merge into the sponsor form and reopen it for editing.
  useEffect(() => {
    if (!prefill) return
    setValues((prev) => ({ ...prev, sponsor: { ...prev.sponsor, ...prefill.values } }))
    setStatus((s) => ({ ...s, sponsor: 'idle' }))
    setErrors({})
  }, [prefill?.nonce]) // eslint-disable-line react-hooks/exhaustive-deps

  const form = forms[tab]
  const v = values[tab]
  const hasBackend = Boolean(FORMSPREE_ENDPOINT)
  const shield = useTurnstile(hasBackend ? TURNSTILE_SITE_KEY : '')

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

  const brief = formatBrief(
    form.briefTitle,
    form.fields.map((f) => [f.label.replace(' (optional)', ''), v[f.name] ?? '']),
  )
  const mailHref = mailtoLink(form.subject(v), brief)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length) {
      const first = form.fields.find((f) => errs[f.name])
      if (first) document.getElementById(`inq-${tab}-${first.name}`)?.focus()
      return
    }
    setCopied(false)
    // Honeypot tripped: look successful to the bot, send nothing.
    if (isBot(e.currentTarget as HTMLFormElement)) return setStatus((s) => ({ ...s, [tab]: 'sent' }))
    if (hasBackend) {
      const at = tab
      let token: string | null = null
      if (shield.enabled) {
        setStatus((s) => ({ ...s, [at]: 'verifying' }))
        token = await shield.getToken()
        // Verification unavailable (blocked script, network, timeout): hand off instead.
        if (!token) return setStatus((s) => ({ ...s, [at]: 'brief' }))
      }
      setStatus((s) => ({ ...s, [at]: 'sending' }))
      const ok = await postForm(FORMSPREE_ENDPOINT, { _subject: form.subject(v), type: form.label, ...v, _gotcha: '' }, token)
      shield.reset()
      // If delivery fails, never dead-end: fall through to the email/copy hand-off.
      setStatus((s) => ({ ...s, [at]: ok ? 'sent' : 'brief' }))
    } else {
      setStatus((s) => ({ ...s, [tab]: 'brief' }))
    }
  }

  const copyBrief = async () => setCopied(await copyText(brief))

  const reset = () => {
    setValues((prev) => ({ ...prev, [tab]: {} }))
    setStatus((s) => ({ ...s, [tab]: 'idle' }))
    setErrors({})
    setCopied(false)
  }
  const edit = () => setStatus((s) => ({ ...s, [tab]: 'idle' }))

  const current = status[tab]

  return (
    <section id="inquiry" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-14 sm:scroll-mt-24 sm:py-20">
      <div aria-hidden className="pointer-events-none absolute left-1/3 top-10 size-[420px] rounded-full bg-gold/5 blur-[130px]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="min-w-0">
          <SectionEyebrow>Work With Us</SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Let’s build something <span className="whitespace-nowrap italic text-gold">India remembers.</span>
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
            <li>
              <a href={`mailto:${brand.email}`} className="group flex min-h-11 gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-charcoal text-gold transition group-hover:border-gold/50">
                  <Mail className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">Business email</span>
                  <span className="block break-all text-sm text-gold underline-offset-4 group-hover:underline">{brand.email}</span>
                </span>
              </a>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={0.05} className="min-w-0">
          <div className="rounded-3xl border border-white/10 bg-charcoal p-4 sm:p-8">
            <div role="tablist" aria-label="Inquiry type" className="grid grid-cols-3 gap-1 rounded-2xl bg-obsidian/70 p-1">
              {tabs.map((id) => {
                const active = tab === id
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => {
                      onTab(id)
                      setErrors({})
                      setCopied(false)
                    }}
                    className={`relative z-10 inline-flex min-h-11 items-center justify-center rounded-xl px-2 py-1.5 text-center text-[11px] font-semibold leading-tight transition-colors sm:text-sm ${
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
                    {forms[id].label}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {current === 'sent' ? (
                <motion.div key={`${tab}-sent`} exit={{ opacity: 0 }} className="flex flex-col items-center px-2 py-12 text-center" role="status">
                  <SuccessCheck />
                  <h3 className="mt-6 font-serif text-2xl font-bold text-ink">Thank you — your brief is with the team.</h3>
                  <p className="mt-2 max-w-sm text-sm text-ink/80">Expect a reply within 24 hours at {v.email}.</p>
                  <button
                    type="button"
                    onClick={reset}
                    className="mt-6 inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-ink hover:border-gold hover:text-gold"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : current === 'brief' ? (
                <motion.div key={`${tab}-brief`} exit={{ opacity: 0 }} className="px-1 py-8 sm:px-2" role="status">
                  <div className="flex items-center gap-4">
                    <SuccessCheck size={56} />
                    <div className="min-w-0">
                      <h3 className="font-serif text-2xl font-bold text-ink">Your brief is ready.</h3>
                      <p className="mt-1 text-sm text-ink/80">Send it straight to {brand.email} in one tap — every detail is already filled in.</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <a
                      href={mailHref}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-crimson px-5 text-sm font-semibold text-white shadow-[0_12px_40px_-12px_rgba(200,16,46,0.9)] transition hover:bg-crimson-hover"
                    >
                      <Mail className="size-4" /> Send Brief via Email App
                    </a>
                    <button
                      type="button"
                      onClick={copyBrief}
                      aria-live="polite"
                      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold transition ${
                        copied ? 'border-emerald-500/50 text-emerald-300' : 'border-white/15 text-ink hover:border-gold hover:text-gold'
                      }`}
                    >
                      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                      {copied ? 'Brief Copied!' : 'Copy Formatted Brief'}
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-white/50">Copied briefs paste cleanly into WhatsApp, LinkedIn or any email.</p>

                  <pre className="mt-5 max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-obsidian/70 p-4 font-sans text-xs leading-relaxed text-ink/80">
                    {brief}
                  </pre>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={edit}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-muted hover:text-ink"
                    >
                      <PenLine className="size-4" /> Edit details
                    </button>
                    <button
                      type="button"
                      onClick={reset}
                      className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-muted hover:text-ink"
                    >
                      Start a new brief
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key={tab}
                  initial={{ opacity: 1, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={submit}
                  onFocus={shield.arm}
                  noValidate
                  className="relative mt-6"
                >
                  <Honeypot />
                  <p className="text-sm text-muted">{form.intro}</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {form.fields.map((f) => {
                      const id = `inq-${tab}-${f.name}`
                      const err = errors[f.name]
                      const border = err ? 'border-crimson-hover focus:border-crimson-hover' : 'border-white/10 focus:border-gold/60'
                      const common = {
                        id,
                        value: v[f.name] ?? '',
                        'aria-invalid': !!err,
                        'aria-describedby': err ? `${id}-err` : undefined,
                      }
                      return (
                        <div key={f.name} className={`min-w-0 ${f.half ? '' : 'sm:col-span-2'}`}>
                          <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink/80">
                            {f.label}
                            {f.required && <span className="text-crimson-hover"> *</span>}
                          </label>
                          {f.type === 'select' ? (
                            <select
                              {...common}
                              onChange={(e) => set(f.name, e.target.value)}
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
                              {...common}
                              rows={4}
                              onChange={(e) => set(f.name, e.target.value)}
                              placeholder={f.placeholder}
                              className={`${inputCls} ${border} resize-y`}
                            />
                          ) : (
                            <input
                              {...common}
                              type={f.type}
                              onChange={(e) => set(f.name, e.target.value)}
                              placeholder={f.placeholder}
                              autoComplete={f.type === 'email' ? 'email' : f.name === 'name' ? 'name' : undefined}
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
                  {shield.widget}
                  <button
                    type="submit"
                    disabled={current === 'sending' || current === 'verifying'}
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-crimson px-6 text-base font-semibold text-white shadow-[0_12px_40px_-12px_rgba(200,16,46,0.9)] transition hover:bg-crimson-hover disabled:opacity-70 sm:w-auto sm:text-sm"
                  >
                    {current === 'verifying' ? (shield.state === 'challenge' ? 'Tick “Verify you are human” above' : 'Verifying…') : current === 'sending' ? 'Sending…' : hasBackend ? form.send : form.prepare} <Send className="size-4" />
                  </button>
                  {hasBackend && shield.enabled && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-white/50">
                      <ShieldCheck className="size-3.5 shrink-0 text-emerald-400/80" />
                      {shield.state === 'error'
                        ? 'Spam check unavailable — you can still send your brief by email.'
                        : 'Spam-protected by Cloudflare Turnstile. No puzzles for most visitors.'}
                    </p>
                  )}
                  {!hasBackend && (
                    <p className="mt-3 text-xs text-white/50">
                      Next step: send your brief to {brand.email} with your email app, or copy it for WhatsApp / LinkedIn.
                    </p>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
