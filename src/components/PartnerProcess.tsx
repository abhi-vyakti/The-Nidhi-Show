import { ArrowRight, ChevronDown } from 'lucide-react'
import { brandFaq, partnershipSteps } from '../data/brandDeals'
import { Reveal, SectionEyebrow } from './Reveal'

/** One line each, summarising the FAQ answers below. */
const atAGlance = [
  ['Disclosure', 'Labelled on every integration, per ASCI'],
  ['Script', 'Your team approves it before it goes live'],
  ['Exclusivity', '90 days, or 6 months on half-year deals'],
  ['Pilot', 'One month, from ₹1–3 Lakh'],
] as const

/** How a partnership works + the questions brand and legal teams always ask. */
export function PartnerProcess({ onStart }: { onStart: () => void }) {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="relative scroll-mt-20 border-t border-white/10 bg-charcoal/30 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <SectionEyebrow>How it works</SectionEyebrow>
          <h2 id="how-it-works-title" className="mt-4 max-w-2xl font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            From first email to a live episode in four steps.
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
            {/* The short version of the answers, for the person skimming on behalf of legal. */}
            <dl className="mt-6 max-w-sm divide-y divide-white/10 border-y border-white/10 text-sm">
              {atAGlance.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div>
              <button
                type="button"
                onClick={onStart}
                className="mt-6 inline-flex min-h-12 items-center gap-2 liquid-gloss liquid-press rounded-full bg-crimson px-6 text-sm font-semibold text-white transition hover:bg-crimson-hover"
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
