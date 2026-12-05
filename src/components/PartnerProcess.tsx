import { ArrowRight, ChevronDown, ShieldCheck } from 'lucide-react'
import { brandFaq, partnershipSteps } from '../data/brandDeals'
import { Reveal, SectionEyebrow } from './Reveal'

/** How a partnership works + the questions brand and legal teams always ask. */
export function PartnerProcess({ onStart }: { onStart: () => void }) {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="relative scroll-mt-20 border-t border-white/10 bg-charcoal/30 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <SectionEyebrow>How A Partnership Works</SectionEyebrow>
          <h2 id="how-it-works-title" className="mt-4 max-w-2xl font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            From brief to live in <span className="whitespace-nowrap italic text-gold">four clear steps.</span>
          </h2>
        </Reveal>

        <Reveal className="mt-10">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {partnershipSteps.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-white/10 bg-charcoal p-5">
                <span className="font-serif text-4xl font-bold text-crimson/80">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 font-serif text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <Reveal className="min-w-0">
            <h3 className="font-serif text-2xl font-bold text-ink sm:text-3xl">Questions brand teams ask</h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Straight answers on disclosure, approvals, exclusivity and reporting, so your legal and procurement teams can move fast.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="size-4" /> ASCI-compliant disclosure on every integration
            </p>
            <div>
              <button
                type="button"
                onClick={onStart}
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-crimson px-6 text-sm font-semibold text-white transition hover:bg-crimson-hover"
              >
                Start Your Brief <ArrowRight className="size-4" />
              </button>
            </div>
          </Reveal>

          <Reveal className="min-w-0">
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-charcoal">
              {brandFaq.map((f) => (
                <details key={f.q} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-left text-sm font-semibold text-ink transition hover:text-gold sm:text-base [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="size-4 shrink-0 text-muted transition group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
