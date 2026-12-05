import { about } from '../data/showData'
import { Reveal, SectionEyebrow } from './Reveal'

export function About() {
  return (
    <section id="about" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* Left: her own line + then / now */}
        <div className="flex min-w-0 flex-col gap-10">
          <Reveal>
            <SectionEyebrow>About Nidhi</SectionEyebrow>
            <blockquote className="mt-6 border-l-2 border-crimson pl-5">
              <p className="font-serif text-4xl font-bold leading-[1.1] text-ink sm:text-5xl">{about.pullQuote}</p>
              <p lang="hi" className="mt-3 font-deva-display text-xl leading-snug text-gold/85 sm:text-2xl">
                {about.pullQuoteHindi}
              </p>
              <cite className="mt-3 block text-sm not-italic text-muted">From Nidhi’s Instagram and Facebook bio</cite>
            </blockquote>
          </Reveal>

          <Reveal delay={0.1}>
            <dl className="grid overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-2">
              {([
                ['Then', about.then],
                ['Now', about.now],
              ] as const).map(([label, items], i) => (
                <div key={label} className={`p-5 sm:p-6 ${i === 1 ? 'border-t border-white/10 bg-white/[0.03] sm:border-l sm:border-t-0' : ''}`}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-gold">{label}</dt>
                  <dd className="mt-3">
                    <ul className="space-y-2 text-sm leading-relaxed text-ink/85">
                      {items.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Right: bio */}
        <div className="min-w-0">
          <Reveal>
            <h2 className="font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Twenty years of reading the news. Now she gets to ask the follow-up.
            </h2>
          </Reveal>
          <div className="mt-8 space-y-5 text-base leading-relaxed text-muted sm:text-lg">
            {about.bio.map((p, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {about.pillars.map((p, i) => (
              <Reveal key={p.title} delay={0.08 * i}>
                <div className="h-full border-t border-white/15 pt-4">
                  <h3 className="font-serif text-lg font-bold text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
