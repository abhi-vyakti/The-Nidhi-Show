import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUp, Mail, MapPin, MessageCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { activePlatforms, brand, navLinks, NEWSLETTER_ENDPOINT, newsletter, platformStats, TURNSTILE_SITE_KEY, type ContentType } from '../data/showData'
import { mailtoLink, postForm } from '../lib/handoff'
import { scrollToTop } from './BackToTop'
import { PlatformIcon, YouTubeIcon } from './PlatformIcons'
import { Wordmark } from './Navbar'
import { Reveal } from './Reveal'
import { Honeypot, isBot, useTurnstile } from './SpamShield'
import { SuccessCheck } from './SuccessCheck'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function BriefingClub() {
  const [email, setEmail] = useState('')
  const [wa, setWa] = useState(false)
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'verifying' | 'sending' | 'sent' | 'handoff'>('idle')
  const shield = useTurnstile(NEWSLETTER_ENDPOINT ? TURNSTILE_SITE_KEY : '')

  const youtube = activePlatforms.find((p) => p.key === 'youtube')
  const joinMailto = mailtoLink(
    'Join the First-Hour Briefing Club',
    `Please add me to the First-Hour Briefing Club.\n\nEmail: ${email.trim()}${wa && phone.trim() ? `\nWhatsApp: ${phone.trim()}` : ''}`,
  )

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!emailRe.test(email.trim())) return setError('Please enter a valid email address.')
    if (wa && phone.trim() && !/^\+?[\d\s-]{10,16}$/.test(phone.trim())) return setError('Please enter a valid WhatsApp number (10+ digits).')
    setError(null)
    if (isBot(e.currentTarget as HTMLFormElement)) return setStatus('sent')
    if (NEWSLETTER_ENDPOINT) {
      let token: string | null = null
      if (shield.enabled) {
        setStatus('verifying')
        token = await shield.getToken()
        if (!token) return setStatus('handoff')
      }
      setStatus('sending')
      const ok = await postForm(
        NEWSLETTER_ENDPOINT,
        { _subject: 'Briefing Club sign-up', type: 'Briefing Club', email: email.trim(), whatsapp: wa ? phone.trim() : '', _gotcha: '' },
        token,
      )
      shield.reset()
      setStatus(ok ? 'sent' : 'handoff')
    } else {
      setStatus('handoff')
    }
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
              {status === 'sent' ? (
                <motion.div key="sent" className="flex items-center gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5" role="status">
                  <SuccessCheck size={52} />
                  <div className="min-w-0">
                    <p className="font-serif text-xl font-bold text-ink">You’re in the club.</p>
                    <p className="mt-1 text-sm text-ink/80">
                      Next episode lands in your inbox{wa && phone.trim() ? ' and on WhatsApp' : ''} within the first hour.
                    </p>
                  </div>
                </motion.div>
              ) : status === 'handoff' ? (
                <motion.div key="handoff" className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5" role="status">
                  <div className="flex items-center gap-4">
                    <SuccessCheck size={48} />
                    <div className="min-w-0">
                      <p className="font-serif text-xl font-bold text-ink">One tap to confirm.</p>
                      <p className="mt-1 text-sm text-ink/80">Send the pre-filled join request, and subscribe on YouTube so you never miss a drop.</p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <a
                      href={joinMailto}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-crimson px-4 text-sm font-semibold text-white transition hover:bg-crimson-hover"
                    >
                      <Mail className="size-4" /> Send Join Request
                    </a>
                    {youtube && (
                      <a
                        href={`${youtube.url}?sub_confirmation=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-sm font-semibold text-ink transition hover:border-gold hover:text-gold"
                      >
                        <YouTubeIcon className="size-4" /> Subscribe on YouTube
                      </a>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} onFocus={shield.arm} noValidate exit={{ opacity: 0 }} className="relative flex min-w-0 flex-col gap-3">
                  <Honeypot />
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
                        className="min-h-12 w-full min-w-0 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-base text-ink placeholder:text-white/35 focus:border-gold/60 focus:outline-none sm:text-sm"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={status === 'sending' || status === 'verifying'}
                      className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-crimson px-6 text-base font-semibold text-white transition hover:bg-crimson-hover disabled:opacity-70 sm:text-sm"
                    >
                      {status === 'verifying' ? (shield.state === 'challenge' ? 'Tick the box below' : 'Verifying…') : status === 'sending' ? 'Joining…' : 'Join the Club'} <ArrowRight className="size-4" />
                    </button>
                  </div>

                  {/* The whole row is the switch — a 44px+ tap target, not just the knob. */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wa}
                    onClick={() => setWa((x) => !x)}
                    className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 text-left transition hover:border-white/20"
                  >
                    <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink/90">
                      <MessageCircle className="size-4 shrink-0 text-emerald-400" />
                      <span className="min-w-0">
                        Also send it on WhatsApp <span className="text-muted">(optional)</span>
                      </span>
                    </span>
                    <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${wa ? 'bg-emerald-500' : 'bg-white/15'}`}>
                      <motion.span
                        animate={{ x: wa ? 20 : 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                        className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow"
                      />
                    </span>
                  </button>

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
                          className="min-h-12 w-full min-w-0 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-base text-ink placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none sm:text-sm"
                        />
                      </motion.label>
                    )}
                  </AnimatePresence>

                  {shield.widget}
                  {error && (
                    <p className="px-2 text-xs text-crimson-hover" role="alert">
                      {error}
                    </p>
                  )}
                  <p className="px-2 text-xs text-white/45">No spam. Unsubscribe in one click.</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

const footLink = 'inline-flex min-h-11 min-w-11 items-center gap-2.5 text-sm text-muted transition hover:text-ink sm:min-h-9 sm:min-w-0'

export function Footer({ onNav }: { onNav: (href: string, tab?: ContentType) => void }) {
  return (
    <footer className="border-t border-white/10 pt-14 sm:pt-20 print:hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <BriefingClub />

        <div className="mt-12 grid gap-10 border-t border-white/10 py-12 md:grid-cols-3">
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
            <ul className="mt-3 space-y-0.5">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault()
                      onNav(l.href, l.tab ?? (l.label === 'Episodes' ? 'podcast' : undefined))
                    }}
                    className={footLink}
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
                  className={footLink}
                >
                  Partner With Us
                </a>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Official Channels</h3>
            <ul className="mt-3 space-y-0.5">
              {activePlatforms.map((p) => (
                <li key={p.key}>
                  <a href={p.url} target="_blank" rel="noreferrer" className={footLink}>
                    <PlatformIcon platform={p.key} className="size-4" /> {p.label}
                    {platformStats[p.key] && <span className="text-ink/70">· {platformStats[p.key]}</span>}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${brand.email}`} className={`${footLink} break-all`}>
                  <Mail className="size-4 shrink-0" /> {brand.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {brand.showName}. All rights reserved.</p>
          <p className="sm:order-last">Concept design &amp; build by Abhijeet Barik</p>
          <button type="button" onClick={scrollToTop} className="inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-muted transition hover:text-gold sm:min-h-9 sm:self-auto">
            Back to Top <ArrowUp className="size-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}
