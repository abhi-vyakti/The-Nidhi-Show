import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Briefcase, FileText, HeartPulse, Shield, ShieldCheck, Target, X } from 'lucide-react'
import { useRef } from 'react'
import { audience, mediaKit, sponsorPackages } from '../data/showData'
import { useModalBehaviour } from './EpisodeModal'
import { Reveal, SectionEyebrow } from './Reveal'

const pkgIcons = { health: HeartPulse, career: Briefcase, defense: Shield }

export function MediaKit({ onOpenKit }: { onOpenKit: () => void }) {
  return (
    <section id="media-kit" className="relative scroll-mt-20 border-t border-white/10 bg-charcoal/30 py-20 sm:scroll-mt-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionEyebrow>Partner With The Show</SectionEyebrow>
            <h2 className="mt-4 max-w-2xl font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              A trusted newsroom voice, <span className="italic text-gold">built for brands.</span>
            </h2>
          </div>
          <p className="max-w-md text-base text-muted">
            Category-exclusive partnerships with an audience that has trusted Nidhi’s voice on national TV for two decades.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-5">
          {/* Audience */}
          <Reveal className="lg:col-span-2">
            <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-crimson/15 text-crimson-hover">
                  <Target className="size-5" />
                </span>
                <h3 className="font-serif text-2xl font-bold text-ink">Audience Profile</h3>
              </div>
              <ul className="mt-8 space-y-7">
                {audience.map((a, i) => (
                  <li key={a.label}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm font-medium text-ink/90">{a.label}</span>
                      <span className="font-serif text-2xl font-bold text-gold">{a.value}%</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-crimson to-gold"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${a.value}%` }}
                        viewport={{ once: true, amount: 0, margin: '200px 0px 200px 0px' }}
                        transition={{ duration: 1.4, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
                {mediaKit.scale.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-white/10 bg-obsidian/60 p-4">
                    <p className="font-serif text-2xl font-bold text-ink">{s.value}</p>
                    <p className="text-xs text-muted">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="flex min-w-0 flex-col gap-5 lg:col-span-3">
            {/* Packages */}
            <Reveal>
              <div className="rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
                <h3 className="font-serif text-2xl font-bold text-ink">Category Sponsorship Packages</h3>
                <p className="mt-1 text-sm text-muted">One partner per category, per quarter — no clutter, no competing reads.</p>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {sponsorPackages.map((p) => {
                    const Icon = pkgIcons[p.icon]
                    return (
                      <div key={p.title} className="group flex flex-col rounded-2xl border border-white/10 bg-obsidian/60 p-5 transition hover:border-gold/40">
                        <Icon className="size-5 text-gold" />
                        <h4 className="mt-4 font-serif text-lg font-bold leading-snug text-ink">{p.title}</h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-gold/80">{p.alignment}</p>
                        <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
                          {p.inclusions.map((inc) => (
                            <li key={inc} className="flex gap-2 text-xs leading-relaxed text-muted">
                              <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-crimson-hover" />
                              {inc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Reveal>

            {/* Media kit CTA */}
            <Reveal delay={0.1}>
              <div className="relative overflow-hidden rounded-3xl border border-crimson/30 bg-gradient-to-br from-crimson/25 via-charcoal to-charcoal p-6 sm:p-8">
                <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-crimson/30 blur-3xl" />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-ink">The 2026 Sponsor Media Kit</h3>
                    <p className="mt-1 max-w-md text-sm text-muted">Scale, brand-safety standards, deliverables and ideal categories — at a glance.</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenKit}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-obsidian transition hover:bg-gold"
                  >
                    <FileText className="size-4" /> Preview Sponsor Media Kit
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

export function MediaKitModal({ open, onClose, onRequestDeck }: { open: boolean; onClose: () => void; onRequestDeck: () => void }) {
  return <AnimatePresence>{open && <KitBody onClose={onClose} onRequestDeck={onRequestDeck} />}</AnimatePresence>
}

function KitBody({ onClose, onRequestDeck }: { onClose: () => void; onRequestDeck: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useModalBehaviour(onClose, closeRef)

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kit-title"
    >
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.98 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-full w-full max-w-4xl overflow-y-auto overscroll-contain bg-charcoal ring-1 ring-white/10 sm:h-auto sm:max-h-full sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-charcoal/90 px-5 py-3 backdrop-blur-md sm:px-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Sponsor Media Kit • 2026</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close media kit"
            className="grid size-9 place-items-center rounded-full bg-white/5 text-ink transition hover:bg-crimson"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="p-5 sm:p-8">
          <h2 id="kit-title" className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            The Nidhi Show <span className="italic text-gold">× Your Brand</span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Long-form Hindi &amp; Hinglish journalism with the credibility of a veteran prime-time anchor — and the reach of a 333K+ digital community.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {mediaKit.scale.map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-obsidian/60 p-4 text-center">
                <p className="font-serif text-3xl font-bold text-ink">{s.value}</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-muted">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 p-5">
              <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-ink">
                <ShieldCheck className="size-5 text-emerald-400" /> Brand Safety
              </h3>
              <ul className="mt-4 space-y-2.5">
                {mediaKit.brandSafety.map((b) => (
                  <li key={b} className="flex gap-2 text-sm text-muted">
                    <BadgeCheck className="mt-0.5 size-4 shrink-0 text-gold" /> {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 p-5">
              <h3 className="font-serif text-xl font-bold text-ink">Deliverables</h3>
              <ul className="mt-4 space-y-2.5">
                {mediaKit.deliverables.map((d) => (
                  <li key={d} className="flex gap-2 text-sm text-muted">
                    <ArrowRight className="mt-0.5 size-4 shrink-0 text-crimson-hover" /> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-white/10 p-5">
            <h3 className="font-serif text-xl font-bold text-ink">Ideal Categories</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {mediaKit.idealCategories.map((c) => (
                <span key={c} className="rounded-full border border-gold/30 bg-gold/5 px-3 py-1.5 text-xs font-semibold text-gold">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">Full rate card, case studies and audience analytics on request.</p>
            <button
              type="button"
              onClick={onRequestDeck}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-crimson px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-crimson-hover"
            >
              Request Sponsorship Deck <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
