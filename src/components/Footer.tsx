import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Mail, MapPin, MessageCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { brand, navLinks, newsletter, platforms } from '../data/showData'
import { PlatformIcon } from './PlatformIcons'
import { Wordmark } from './Navbar'
import { Reveal } from './Reveal'
import { SuccessCheck } from './SuccessCheck'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function BriefingClub() {
  const [email, setEmail] = useState('')
  const [wa, setWa] = useState(false)
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!emailRe.test(email.trim())) return setError('Please enter a valid email address.')
    if (wa && phone.trim() && !/^\+?[\d\s-]{10,16}$/.test(phone.trim())) return setError('Please enter a valid WhatsApp number (10+ digits).')
    setError(null)
    // REPLACE: connect to Mailchimp / ConvertKit / WhatsApp Business API here.
    setDone(true)
  }

  return (
    <Reveal>
      <div className="relative overflow-hidden rounded-3xl border border-crimson/30 bg-gradient-to-br from-[#2a0a10] via-[#150709] to-charcoal p-6 sm:p-10">
        <div aria-hidden className="absolute -left-20 -top-24 size-72 rounded-full bg-crimson/25 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="min-w-0">
            <p lang="hi" className="font-deva text-sm text-gold/80">
              {newsletter.hindi}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">{newsletter.title}</h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">{newsletter.body}</p>
          </div>

          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5"
                  role="status"
                >
                  <SuccessCheck size={52} />
                  <div className="min-w-0">
                    <p className="font-serif text-xl font-bold text-ink">You’re in the club.</p>
                    <p className="mt-1 text-sm text-muted">
                      Next episode lands in your inbox{wa && phone.trim() ? ' and on WhatsApp' : ''} within the first hour.
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0 }} className="flex min-w-0 flex-col gap-3">
                  <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
                    <label className="min-w-0 flex-1">
                      <span className="sr-only">Email address</span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          setError(null)
                        }}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="w-full min-w-0 rounded-full border border-white/15 bg-black/40 px-5 py-3.5 text-base text-ink placeholder:text-white/35 focus:border-gold/60 focus:outline-none sm:text-sm"
                      />
                    </label>
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-crimson px-6 py-3.5 text-base font-semibold text-white transition hover:bg-crimson-hover sm:text-sm"
                    >
                      Join the Club <ArrowRight className="size-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
                    <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink/90">
                      <MessageCircle className="size-4 shrink-0 text-emerald-400" />
                      <span className="min-w-0">Also send it on WhatsApp <span className="text-muted">(optional)</span></span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={wa}
                      aria-label="Also receive briefings on WhatsApp"
                      onClick={() => setWa((x) => !x)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${wa ? 'bg-emerald-500' : 'bg-white/15'}`}
                    >
                      <motion.span
                        animate={{ x: wa ? 20 : 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                        className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow"
                      />
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {wa && (
                      <motion.label
                        key="phone"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="block min-w-0 overflow-hidden"
                      >
                        <span className="sr-only">WhatsApp number</span>
                        <input
                          type="tel"
                          inputMode="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value)
                            setError(null)
                          }}
                          placeholder="+91 98xxx xxxxx (optional)"
                          autoComplete="tel"
                          className="w-full min-w-0 rounded-full border border-white/15 bg-black/40 px-5 py-3.5 text-base text-ink placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none sm:text-sm"
                        />
                      </motion.label>
                    )}
                  </AnimatePresence>

                  {error && <p className="px-2 text-xs text-crimson-hover">{error}</p>}
                  <p className="px-2 text-xs text-white/40">No spam. Unsubscribe in one click.</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

export function Footer({ onNav }: { onNav: (href: string, tab?: 'podcast' | 'explainer') => void }) {
  return (
    <footer className="border-t border-white/10 pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <BriefingClub />

        <div className="mt-16 grid gap-10 border-t border-white/10 py-14 md:grid-cols-3">
          <div className="min-w-0">
            <Wordmark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Long-form Hindi &amp; Hinglish conversations and 5-minute Nidhi Explained briefings from veteran news anchor {brand.host}.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
              <MapPin className="size-4 text-gold" /> {brand.location}
            </p>
          </div>

          <div className="min-w-0">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Explore</h3>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault()
                      onNav(l.href, l.tab ?? (l.label === 'Episodes' ? 'podcast' : undefined))
                    }}
                    className="text-sm text-muted transition hover:text-ink"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#inquiry"
                  onClick={(e) => {
                    e.preventDefault()
                    onNav('#inquiry')
                  }}
                  className="text-sm text-muted transition hover:text-ink"
                >
                  Partner With Us
                </a>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Official Channels</h3>
            <ul className="mt-4 space-y-2.5">
              {platforms.map((p) => (
                <li key={p.key}>
                  {p.verified ? (
                    <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 text-sm text-muted transition hover:text-ink">
                      <PlatformIcon platform={p.key} className="size-4" /> {p.label}
                    </a>
                  ) : (
                    <span aria-disabled="true" className="inline-flex cursor-default items-center gap-2.5 text-sm text-white/30">
                      <PlatformIcon platform={p.key} className="size-4" /> {p.label}
                      <span className="rounded-full border border-white/10 px-1.5 py-px text-[9px] font-semibold uppercase tracking-wider">Coming Soon</span>
                    </span>
                  )}
                </li>
              ))}
              <li>
                <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2.5 break-all text-sm text-muted transition hover:text-ink">
                  <Mail className="size-4 shrink-0" /> {brand.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {brand.showName}. All rights reserved.</p>
          <p>Concept design &amp; build by Abhijeet Barik</p>
        </div>
      </div>
    </footer>
  )
}
