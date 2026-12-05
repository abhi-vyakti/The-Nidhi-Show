import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { Check, Copy, Lock, Mail, PenLine, Send, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { packageOptions } from '../data/brandDeals'
import { brand, FORMSPREE_ENDPOINT, inquiry, sponsorPackages, TURNSTILE_SITE_KEY } from '../data/showData'
import { formatBrief, mailtoLink, postForm } from '../lib/handoff'
import { copyText } from '../lib/scroll'
import { useModalBehaviour } from './EpisodeModal'
import { Reveal, SectionEyebrow } from './Reveal'
import { Honeypot, isBot, useTurnstile } from './SpamShield'
import { SuccessCheck } from './SuccessCheck'

export type InquiryTab = 'sponsor' | 'guest' | 'press'

/** Values pushed into the sponsor form from elsewhere (campaign planner, proposal links). */
export type InquiryPrefill = { nonce: number; values: Record<string, string> }

type Field = {
  name: string
  label: string
  type: 'text' | 'email' | 'select' | 'textarea' | 'date' | 'url' | 'plan'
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
    intro: 'Tell us about your brand and goals. We’ll reply with the full deck and open slots.',
    prepare: 'Prepare Sponsorship Brief',
    send: 'Send Sponsorship Brief',
    briefTitle: 'Brand Sponsorship Brief — The Nidhi Show',
    subject: (v) => `Sponsorship Brief — ${v.company || 'New brand'}`,
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, half: true, placeholder: 'e.g. Aarav Mehta' },
      { name: 'company', label: 'Brand / Company', type: 'text', required: true, half: true, placeholder: 'e.g. Apollo Diagnostics / Agency' },
      { name: 'email', label: 'Work email', type: 'email', required: true, placeholder: 'name@company.com' },
      // One choice instead of a budget picker and a package picker that repeated the same tiers.
      // It writes both `package` and `budget`, so the team still gets both.
      { name: 'budget', label: 'Which plan fits?', type: 'plan', required: true },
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
      { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'name@organisation.com' },
      { name: 'eventType', label: 'Request type', type: 'select', required: true, options: inquiry.pressTypes },
      { name: 'date', label: 'Event date (optional)', type: 'date' },
      { name: 'message', label: 'Details', type: 'textarea', required: true, placeholder: 'Event, audience, format, location…' },
    ],
  },
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const inputCls =
  'min-h-12 w-full min-w-0 rounded-xl border bg-obsidian/70 px-4 py-3 text-base text-ink placeholder:text-white/30 transition focus:outline-none focus:ring-4 focus:ring-gold/10 sm:text-sm'

/** "₹3–7 Lakh (Health & Wellness tier)" → ["₹3–7 Lakh", "Health & Wellness tier"]: big line, small line. */
const splitOption = (o: string): [string, string] => {
  const m = o.match(/^(.*?)\s*\((.*)\)$/)
  return m ? [m[1], m[2]] : [o, '']
}

type Plan = { title: string; price: string; note: string; budget: string; pkg: string }
const PILOT_BUDGET = inquiry.budgets[0]
/** The three category packages: the main choice. */
const mainPlans: Plan[] = sponsorPackages.map((p, i) => ({
  title: p.title.replace(/ Partner$/, ''),
  price: p.budget,
  note: `${p.term} · ${p.exclusivity.replace(' category exclusivity', ' exclusivity')}`,
  budget: inquiry.budgets[i + 1],
  pkg: packageOptions[i],
}))
/** Smaller ways in: a paid trial, or no idea yet. */
const pilotPlan: Plan = { title: '1-month pilot', price: splitOption(PILOT_BUDGET)[0], note: '', budget: PILOT_BUDGET, pkg: 'Pilot (1 month)' }
const unsurePlan: Plan = {
  title: 'Not sure yet',
  price: '',
  note: 'We’ll suggest a plan',
  budget: inquiry.budgets[inquiry.budgets.length - 1],
  pkg: packageOptions[packageOptions.length - 1],
}
/** Which card a set of values points at; prefills from the planner can pair a pilot with a category. */
const isPlanOn = (pl: Plan, v: Record<string, string>) => {
  if (pl === pilotPlan) return v.budget === PILOT_BUDGET
  if (v.budget === PILOT_BUDGET) return false
  if (pl === unsurePlan) return v.budget === pl.budget || (!!v.package && v.package === pl.pkg)
  return v.package === pl.pkg
}

type Status = 'idle' | 'verifying' | 'sending' | 'sent' | 'brief'

export function Inquiry({
  tab,
  onTab,
  prefill,
  drawer = false,
  onCloseDrawer = () => {},
}: {
  tab: InquiryTab
  onTab: (t: InquiryTab) => void
  prefill?: InquiryPrefill | null
  /** Show the form in a slide-over panel instead of in place. */
  drawer?: boolean
  onCloseDrawer?: () => void
}) {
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
  const shield = useTurnstile(hasBackend ? TURNSTILE_SITE_KEY : '', 'always')
  // Show the Cloudflare check as soon as the form comes near the screen, not on the first
  // keystroke, so every visitor sees it before they send.
  const { enabled: shieldOn, arm: armShield } = shield
  useEffect(() => {
    const el = document.getElementById('inquiry')
    if (!shieldOn || !el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          armShield()
          io.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shieldOn, armShield])

  // The panel can open anywhere on the page: show the Cloudflare check straight away.
  useEffect(() => {
    if (drawer && shieldOn) armShield()
  }, [drawer, shieldOn, armShield])

  const set = (name: string, value: string, extra: Record<string, string> = {}) => {
    setValues((prev) => ({ ...prev, [tab]: { ...prev[tab], [name]: value, ...extra } }))
    setErrors((prev) => {
      const next = { ...prev }
      for (const k of [name, ...Object.keys(extra)]) delete next[k]
      return next
    })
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
    form.fields.flatMap((f): [string, string][] =>
      f.type === 'plan' ? [['Package', v.package ?? ''], ['Budget', v.budget ?? '']] : [[f.label.replace(' (optional)', ''), v[f.name] ?? '']],
    ),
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

  const card = (
    <div className="rounded-3xl border border-white/10 bg-charcoal p-4 sm:p-8">
      <LiquidTabs
        active={tab}
        onSelect={(id) => {
          onTab(id)
          setErrors({})
          setCopied(false)
        }}
      />

      <AnimatePresence mode="wait" initial={false}>
        {current === 'sent' ? (
          <motion.div key={`${tab}-sent`} exit={{ opacity: 0 }} className="flex flex-col items-center px-2 py-12 text-center" role="status">
            <SuccessCheck />
            <h3 className="mt-6 font-serif text-2xl font-bold text-ink">Thanks. Your brief is with the team.</h3>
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
                <p className="mt-1 text-sm text-ink/80">Send it to {brand.email} in one tap. Every detail is already filled in.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                href={mailHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 liquid-press rounded-full bg-crimson px-5 text-sm font-semibold text-white transition hover:bg-crimson-hover"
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
            initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(6px)', transition: { duration: 0.14 } }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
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
                    {f.type === 'select' || f.type === 'plan' ? (
                      <p id={`${id}-label`} className="mb-2 block text-xs font-semibold text-ink/80">
                        {f.label}
                        {f.required && <span className="text-crimson-hover"> *</span>}
                      </p>
                    ) : (
                      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink/80">
                        {f.label}
                        {f.required && <span className="text-crimson-hover"> *</span>}
                      </label>
                    )}
                    {f.type === 'plan' ? (
                      <div id={id} role="radiogroup" aria-labelledby={`${id}-label`} aria-describedby={err ? `${id}-err` : undefined} tabIndex={-1} className="focus:outline-none">
                        <div className="grid gap-2 sm:grid-cols-3">
                          {mainPlans.map((pl) => {
                            const on = isPlanOn(pl, v)
                            return (
                              <button
                                key={pl.pkg}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => set('budget', pl.budget, { package: pl.pkg })}
                                className={`relative flex flex-col items-start rounded-xl border p-3.5 pr-9 text-left transition ${
                                  on
                                    ? 'border-gold bg-gold/10 shadow-[0_0_0_3px_rgb(212_175_55_/_0.12)]'
                                    : err
                                      ? 'border-crimson-hover/60 bg-obsidian/70 hover:border-white/30'
                                      : 'border-white/10 bg-obsidian/70 hover:border-white/30'
                                }`}
                              >
                                <span className="text-sm font-semibold leading-snug text-ink">{pl.title}</span>
                                <span className="mt-2 font-serif text-xl font-bold leading-none text-gold">{pl.price}</span>
                                <span className="mt-1.5 text-[11px] leading-snug text-muted">{pl.note}</span>
                                <span
                                  aria-hidden
                                  className={`absolute right-3 top-3 grid size-4 place-items-center rounded-full border transition ${on ? 'border-gold bg-gold' : 'border-white/25'}`}
                                >
                                  {on && <Check className="size-3 text-obsidian" strokeWidth={3} />}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {[pilotPlan, unsurePlan].map((pl) => {
                            const on = isPlanOn(pl, v)
                            return (
                              <button
                                key={pl.pkg}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => set('budget', pl.budget, { package: pl.pkg })}
                                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition ${
                                  on ? 'border-gold bg-gold/10 text-ink' : err ? 'border-crimson-hover/60 text-ink/85 hover:border-white/30' : 'border-white/10 text-ink/85 hover:border-white/30'
                                }`}
                              >
                                {on && <Check className="size-3.5 text-gold" />}
                                <span className="font-semibold">{pl.title}</span>
                                <span className={on ? 'text-gold' : 'text-muted'}>{pl.price || pl.note}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ) : f.type === 'select' ? (
                      // Tap-to-pick cards instead of a dropdown: every option is visible at once.
                      <div
                        id={id}
                        role="radiogroup"
                        aria-labelledby={`${id}-label`}
                        aria-describedby={err ? `${id}-err` : undefined}
                        tabIndex={-1}
                        className={`grid gap-2 focus:outline-none ${f.name === 'package' ? 'grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]' : 'grid-cols-3 sm:grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]'}`}
                      >
                        {f.options!.map((o) => {
                          const [main, fullSub] = splitOption(o)
                          // Budgets keep short notes ("pilot"); the tier names repeat the package choice below.
                          const sub = f.name === 'budget' && fullSub.length > 12 ? '' : fullSub
                          const on = v[f.name] === o
                          return (
                            <button
                              key={o}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              onClick={() => set(f.name, o)}
                              className={`flex min-h-12 flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition ${
                                on
                                  ? 'border-gold bg-gold/10 text-ink shadow-[0_0_0_3px_rgb(212_175_55_/_0.12)]'
                                  : err
                                    ? 'border-crimson-hover/60 bg-obsidian/70 text-ink/85 hover:border-white/30'
                                    : 'border-white/10 bg-obsidian/70 text-ink/85 hover:border-white/30 hover:text-ink'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                                {on && <Check className="size-3.5 text-gold" />}
                                {main}
                              </span>
                              {sub && <span className={`text-[11px] leading-snug ${on ? 'text-gold' : 'text-muted'}`}>{sub}</span>}
                            </button>
                          )
                        })}
                      </div>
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
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 liquid-press rounded-full bg-crimson px-7 text-base font-semibold text-white shadow-lg shadow-crimson/20 transition hover:bg-crimson-hover disabled:opacity-70 sm:w-auto sm:text-sm"
            >
              {current === 'verifying' ? (shield.state === 'challenge' ? 'Tick “Verify you are human” above' : 'Verifying…') : current === 'sending' ? 'Sending…' : hasBackend ? form.send : form.prepare} <Send className="size-4" />
            </button>
            {hasBackend && shield.enabled && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-white/50">
                <Lock className="size-3.5 shrink-0 text-gold/70" />
                {shield.state === 'error'
                  ? 'The spam check didn’t load. You can still send your brief by email.'
                  : 'Only Nidhi’s team reads this. You won’t be added to any mailing list.'}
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
  )

  return (
    <section id="inquiry" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="min-w-0">
          <SectionEyebrow>Contact</SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Tell us what you have in mind.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Brand partnerships, guest pitches, speaking and press. Every message is read by a person on Nidhi’s team.
          </p>

          <dl className="mt-10 divide-y divide-white/10 border-y border-white/10">
            <div className="py-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Email</dt>
              <dd className="mt-1">
                <a href={`mailto:${brand.email}`} className="-my-2 inline-flex min-h-11 items-center break-all text-base font-semibold text-gold underline-offset-4 hover:underline">
                  {brand.email}
                </a>
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Reply time</dt>
              <dd className="mt-1 text-sm text-ink">{inquiry.responsePromise}</dd>
            </div>
            <div className="py-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Based in</dt>
              <dd className="mt-1 text-sm text-ink">{inquiry.headquarters}</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={0.05} className="min-w-0">
          {drawer ? (
            <div className="grid min-h-[16rem] place-items-center rounded-3xl border border-dashed border-white/15 p-8 text-center">
              <p className="text-sm text-muted">Your brief is open in the panel.</p>
            </div>
          ) : (
            card
          )}
        </Reveal>
      </div>
      {/* The same form, brought to the visitor: every Partner / Book / Send-plan button opens it
          in a panel over wherever they are, instead of scrolling them to the end of the page. */}
      {createPortal(<AnimatePresence>{drawer && <BriefDrawer onClose={onCloseDrawer}>{card}</BriefDrawer>}</AnimatePresence>, document.body)}
    </section>
  )
}

/**
 * Tabs with a liquid pill: its leading edge springs ahead and the trailing edge follows on a
 * softer spring, so the pill stretches toward the new tab and settles back like a drop.
 */
function LiquidTabs({ active, onSelect }: { active: InquiryTab; onSelect: (t: InquiryTab) => void }) {
  const listRef = useRef<HTMLDivElement>(null)
  const btns = useRef<(HTMLButtonElement | null)[]>([])
  const left = useMotionValue(0)
  const right = useMotionValue(0)
  const width = useTransform([left, right], ([l, r]: number[]) => Math.max(0, r - l))
  const reduce = useReducedMotion()
  const index = tabs.indexOf(active)
  const shown = useRef<number | null>(null)

  const place = useCallback(
    (i: number, smooth: boolean) => {
      const b = btns.current[i]
      if (!b) return
      const l = b.offsetLeft
      const r = l + b.offsetWidth
      const from = shown.current
      shown.current = i
      if (!smooth || reduce || from === null || from === i) {
        left.set(l)
        right.set(r)
        return
      }
      const lead = { type: 'spring', stiffness: 560, damping: 36, mass: 0.7 } as const
      const trail = { type: 'spring', stiffness: 170, damping: 20, mass: 0.9 } as const
      const forward = i > from
      animate(left, l, forward ? trail : lead)
      animate(right, r, forward ? lead : trail)
    },
    [left, right, reduce],
  )

  useLayoutEffect(() => place(index, true), [index, place])
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const ro = new ResizeObserver(() => shown.current !== null && place(shown.current, false))
    ro.observe(el)
    return () => ro.disconnect()
  }, [place])

  return (
    <div ref={listRef} role="tablist" aria-label="Inquiry type" className="liquid-glass relative grid grid-cols-3 gap-1 rounded-[22px] p-1 [--lg-dim:70%]">
      <motion.span
        aria-hidden
        style={{ left, width }}
        className="absolute inset-y-1 rounded-[18px] bg-crimson shadow-[0_8px_20px_-10px_rgb(200_16_46_/_0.6)]"
      />
      {tabs.map((id, i) => {
        const on = id === active
        return (
          <button
            key={id}
            ref={(el) => {
              btns.current[i] = el
            }}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onSelect(id)}
            className={`relative z-10 inline-flex min-h-11 items-center justify-center rounded-xl px-2 py-1.5 text-center text-[11px] font-semibold leading-tight transition-colors duration-300 sm:text-sm ${
              on ? 'text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {forms[id].label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * The brief as a panel: slides in from the right on wider screens, up from the bottom on
 * phones. Escape, the backdrop and the close button all close it; the form keeps what was typed.
 */
function BriefDrawer({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useModalBehaviour(onClose, closeRef, panelRef)
  const reduce = useReducedMotion()
  const [wide] = useState(() => window.matchMedia('(min-width: 640px)').matches)
  const hidden = reduce ? { opacity: 0 } : wide ? { x: '105%' } : { y: '100%' }

  return (
    <motion.div className="fixed inset-0 z-[100] print:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="brief-drawer-title"
        className="absolute inset-x-0 bottom-0 top-[5vh] flex flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-obsidian shadow-2xl shadow-black/70 sm:inset-y-3 sm:left-auto sm:right-3 sm:w-[min(38rem,calc(100vw-1.5rem))] sm:rounded-[28px]"
        initial={hidden}
        animate={{ x: 0, y: 0, opacity: 1 }}
        exit={hidden}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
      >
        <div className="liquid-bar relative z-10 flex items-start justify-between gap-4 px-5 pb-4 pt-3 sm:px-6 sm:pt-5">
          <span aria-hidden className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/20 sm:hidden" />
          <div className="min-w-0 pt-3 sm:pt-0">
            <h2 id="brief-drawer-title" className="font-serif text-2xl font-bold leading-tight text-ink">
              Tell us what you have in mind.
            </h2>
            <p className="mt-1 text-xs text-muted">{inquiry.responsePromise}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close the brief"
            className="mt-2 grid size-11 shrink-0 place-items-center rounded-full border border-white/10 text-ink transition hover:border-gold hover:text-gold sm:mt-0"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5">{children}</div>
      </motion.div>
    </motion.div>
  )
}
