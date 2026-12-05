import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Briefcase, Download, FileText, HeartPulse, Lock, Shield, ShieldCheck, Target, X } from 'lucide-react'
import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { audienceAsOf } from '../data/brandDeals'
import { activePlatforms, audience, brand, mediaKit, platformStats, sponsorPackages, totalFollowers } from '../data/showData'
import { useModalBehaviour } from './EpisodeModal'
import { Reveal, SectionEyebrow } from './Reveal'

const pkgIcons = { health: HeartPulse, career: Briefcase, defense: Shield }

/** Opens the browser print dialog with only the one-page kit visible ("Save as PDF"). */
export function printMediaKit() {
  const prevTitle = document.title
  document.title = 'The-Nidhi-Show-Sponsor-Media-Kit-2026'
  const restore = () => {
    document.title = prevTitle
    window.removeEventListener('afterprint', restore)
  }
  window.addEventListener('afterprint', restore)
  window.print()
}

export function MediaKit({ onOpenKit }: { onOpenKit: () => void }) {
  return (
    <section id="media-kit" className="relative scroll-mt-20 border-t border-white/10 bg-charcoal/30 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionEyebrow>Partner With The Show</SectionEyebrow>
            <h2 className="mt-4 max-w-2xl font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              A trusted newsroom voice, <span className="whitespace-nowrap italic text-gold">built for brands.</span>
            </h2>
          </div>
          <p className="max-w-md text-base text-muted">
            Category-exclusive partnerships with an audience that has trusted Nidhi’s voice on national TV for two decades.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-5">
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
                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-white/5"
                      role="progressbar"
                      aria-label={a.label}
                      aria-valuenow={a.value}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-crimson to-gold"
                        initial={{ width: '12%' }}
                        whileInView={{ width: `${a.value}%` }}
                        viewport={{ once: true, amount: 0, margin: '250px 0px 250px 0px' }}
                        transition={{ duration: 1.1, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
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
            {/* Packages with concrete tier deliverables */}
            <Reveal>
              <div className="rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
                <h3 className="font-serif text-2xl font-bold text-ink">Category Sponsorship Packages</h3>
                <p className="mt-1 text-sm text-muted">One partner per category — no clutter, no competing reads. Indicative investment shown.</p>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {sponsorPackages.map((p) => {
                    const Icon = pkgIcons[p.icon]
                    return (
                      <div key={p.title} className="flex flex-col rounded-2xl border border-white/10 bg-obsidian/60 p-5 transition hover:border-gold/40">
                        <Icon className="size-5 text-gold" />
                        <h4 className="mt-4 font-serif text-lg font-bold leading-snug text-ink">{p.title}</h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-gold/80">{p.alignment}</p>
                        <p className="mt-4 font-serif text-2xl font-bold text-ink">
                          {p.budget}
                          <span className="ml-1.5 font-sans text-xs font-medium text-muted">{p.term}</span>
                        </p>
                        <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
                          {p.deliverables.map((d) => (
                            <li key={d} className="flex gap-2 text-xs leading-relaxed text-muted">
                              <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-crimson-hover" />
                              {d}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[11px] font-semibold uppercase tracking-wider text-ink/70">
                          <Lock className="size-3 text-gold" /> {p.exclusivity}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Reveal>

            {/* Media kit CTA */}
            <Reveal delay={0.05}>
              <div className="relative overflow-hidden rounded-3xl border border-crimson/30 bg-gradient-to-br from-crimson/25 via-charcoal to-charcoal p-6 sm:p-8">
                <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-crimson/30 blur-3xl" />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-ink">The 2026 Sponsor Media Kit</h3>
                    <p className="mt-1 max-w-md text-sm text-muted">Scale, brand-safety standards, deliverables and tiers — preview it here or save the 1-page PDF.</p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                    <button
                      type="button"
                      onClick={onOpenKit}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-obsidian transition hover:bg-gold"
                    >
                      <FileText className="size-4" /> Preview Sponsor Media Kit
                    </button>
                    <button
                      type="button"
                      onClick={printMediaKit}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-ink/80 transition hover:text-gold"
                    >
                      <Download className="size-4" /> Download 1-Page PDF
                    </button>
                  </div>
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
  return createPortal(<AnimatePresence>{open && <KitBody onClose={onClose} onRequestDeck={onRequestDeck} />}</AnimatePresence>, document.body)
}

function KitBody({ onClose, onRequestDeck }: { onClose: () => void; onRequestDeck: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useModalBehaviour(onClose, closeRef, panelRef)

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6 print:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kit-title"
    >
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <motion.div
        ref={panelRef}
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-full w-full max-w-4xl overflow-y-auto overscroll-contain bg-charcoal ring-1 ring-white/10 sm:h-auto sm:max-h-full sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-charcoal/90 px-5 py-2 backdrop-blur-md sm:px-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Sponsor Media Kit • 2026</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close media kit"
            className="grid size-11 place-items-center rounded-full bg-white/5 text-ink transition hover:bg-crimson"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="p-5 sm:p-8">
          <h2 id="kit-title" className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            The Nidhi Show <span className="whitespace-nowrap italic text-gold">× Your Brand</span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Long-form Hindi &amp; Hinglish journalism with the credibility of a veteran prime-time anchor — and the reach of a {totalFollowers} community across YouTube ({platformStats.youtube}), Instagram ({platformStats.instagram}) and Facebook ({platformStats.facebook} page, {platformStats['facebook-profile']} profile).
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
            <h3 className="font-serif text-xl font-bold text-ink">Partnership Tiers</h3>
            <ul className="mt-4 divide-y divide-white/10">
              {sponsorPackages.map((p) => (
                <li key={p.title} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="text-sm font-semibold text-ink">{p.title}</span>
                  <span className="text-sm text-muted">
                    <span className="font-semibold text-gold">{p.budget}</span> {p.term} · {p.exclusivity}
                  </span>
                </li>
              ))}
            </ul>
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

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={printMediaKit}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-ink transition hover:border-gold hover:text-gold"
            >
              <Download className="size-4" /> Download 1-Page Media Kit (PDF)
            </button>
            <button
              type="button"
              onClick={onRequestDeck}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-crimson px-6 text-sm font-semibold text-white transition hover:bg-crimson-hover"
            >
              Request Sponsorship Deck <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/**
 * Print-only, single-page A4 media kit. Hidden on screen; when printing, everything
 * else is hidden (see `print:hidden` and the @media print rules in index.css).
 */
export function PrintableMediaKit({ preparedFor }: { preparedFor?: string }) {
  return (
    <article className="print-kit hidden text-[11pt] leading-snug text-neutral-900 print:block">
      <header className="flex items-end justify-between border-b-2 border-[#C8102E] pb-3">
        <div>
          <p className="text-[9pt] font-bold uppercase tracking-[0.25em] text-[#C8102E]">
            Sponsor Media Kit • 2026{preparedFor ? ` • Prepared for ${preparedFor}` : ''}
          </p>
          <h1 className="font-serif text-[24pt] font-bold leading-tight">{brand.showName}</h1>
          <p className="text-[10pt] text-neutral-600">
            with {brand.host} — {brand.hostRole} • {brand.location}
          </p>
        </div>
        <div className="text-right text-[9pt] text-neutral-700">
          <p className="font-semibold">{brand.email}</p>
          {activePlatforms.map((p) => (
            <p key={p.key}>
              {p.label}: {p.handle}
              {platformStats[p.key] ? ` (${platformStats[p.key]})` : ''}
            </p>
          ))}
        </div>
      </header>

      <p className="mt-3 text-[10.5pt]">
        Long-form Hindi &amp; Hinglish conversations about real human stories, with the credibility of a 20+ year prime-time news anchor (TV9 Bharatvarsh,
        Republic Bharat, ABP News, Zee News, India News / NewsX and Sahara Samay), now independent and digital-first. Most-watched podcast: 549K+ views.
        Top Short: 7M+ views.
      </p>

      <section className="mt-4 grid grid-cols-4 gap-2">
        {mediaKit.scale.map((s) => (
          <div key={s.label} className="rounded border border-neutral-300 p-2 text-center">
            <p className="font-serif text-[16pt] font-bold">{s.value}</p>
            <p className="text-[8pt] uppercase tracking-wider text-neutral-600">{s.label}</p>
          </div>
        ))}
      </section>
      <p className="mt-1 text-right text-[7.5pt] text-neutral-500">Audience data as of {audienceAsOf} · verify live on YouTube, Instagram and Facebook</p>

      <section className="mt-4 grid grid-cols-2 gap-5">
        <div>
          <h2 className="text-[10pt] font-bold uppercase tracking-wider text-[#C8102E]">Audience</h2>
          <ul className="mt-1.5 space-y-1 text-[9.5pt]">
            {audience.map((a) => (
              <li key={a.label}>
                <span className="font-semibold">{a.value}%</span> {a.label}
              </li>
            ))}
          </ul>
          <h2 className="mt-3 text-[10pt] font-bold uppercase tracking-wider text-[#C8102E]">Brand Safety</h2>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[9.5pt]">
            {mediaKit.brandSafety.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[10pt] font-bold uppercase tracking-wider text-[#C8102E]">Deliverables</h2>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[9.5pt]">
            {mediaKit.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <h2 className="mt-3 text-[10pt] font-bold uppercase tracking-wider text-[#C8102E]">Ideal Categories</h2>
          <p className="mt-1.5 text-[9.5pt]">{mediaKit.idealCategories.join(' • ')}</p>
        </div>
      </section>

      <section className="mt-4">
        <h2 className="text-[10pt] font-bold uppercase tracking-wider text-[#C8102E]">Category Partnership Tiers (indicative)</h2>
        <div className="mt-2 grid grid-cols-3 gap-2.5">
          {sponsorPackages.map((p) => (
            <div key={p.title} className="rounded border border-neutral-300 p-2.5">
              <p className="text-[10pt] font-bold leading-tight">{p.title}</p>
              <p className="mt-0.5 text-[8.5pt] text-neutral-600">{p.alignment}</p>
              <p className="mt-1.5 text-[11pt] font-bold text-[#C8102E]">
                {p.budget} <span className="text-[8.5pt] font-normal text-neutral-600">{p.term}</span>
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-3.5 text-[8.5pt]">
                {p.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <p className="mt-1 text-[8pt] font-semibold uppercase tracking-wide text-neutral-700">{p.exclusivity}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-4 border-t border-neutral-300 pt-2 text-[9pt] text-neutral-700">
        To book a category or request the full rate card: <span className="font-semibold">{brand.email}</span> • Replies within 24 hours.
      </footer>
    </article>
  )
}
