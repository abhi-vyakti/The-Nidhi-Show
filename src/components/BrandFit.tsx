import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarRange, Check, Lightbulb, Play, Quote, Sparkles, Target } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  audienceAsOf,
  brandCategories,
  campaignDurations,
  campaignFormats,
  campaignGoals,
  caseStudies,
  getBrandCategory,
  packageOptionLabel,
  pastPartners,
  testimonials,
  verifiableProof,
  type BrandCategoryKey,
} from '../data/brandDeals'
import { findEpisode, inquiry, sponsorPackages, type Episode } from '../data/showData'
import { Reveal, SectionEyebrow } from './Reveal'
import { ViralShorts } from './ViralShorts'
import { YouTubeThumb } from './YouTubeThumb'

type Props = {
  /** Brand name from a personalised proposal link (?for=…). */
  brandName?: string
  initialCategory?: BrandCategoryKey
  onOpenEpisode: (e: Episode) => void
  /** Hands the finished plan to the inquiry form. */
  onSendPlan: (values: Record<string, string>) => void
}

const pill = (on: boolean) =>
  `inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition sm:min-h-10 ${
    on ? 'border-gold bg-gold/15 text-gold' : 'border-white/10 bg-obsidian/60 text-muted hover:border-white/25 hover:text-ink'
  }`

export function BrandFit({ brandName, initialCategory, onOpenEpisode, onSendPlan }: Props) {
  const [catKey, setCatKey] = useState<BrandCategoryKey>(initialCategory ?? 'health')
  const [goal, setGoal] = useState<(typeof campaignGoals)[number]['key']>('awareness')
  const [duration, setDuration] = useState<(typeof campaignDurations)[number]['key']>('quarter')
  const [formats, setFormats] = useState<string[]>([campaignFormats[0], campaignFormats[2]])

  useEffect(() => {
    if (initialCategory) setCatKey(initialCategory)
  }, [initialCategory])

  const cat = getBrandCategory(catKey)!
  const pkg = cat.packageIndex !== null ? sponsorPackages[cat.packageIndex] : null
  const proof = cat.proofEpisodes.map(findEpisode).filter((e): e is Episode => Boolean(e))
  const dur = campaignDurations.find((d) => d.key === duration)!
  const goalInfo = campaignGoals.find((g) => g.key === goal)!

  const investment = dur.budget ?? (pkg ? `${pkg.budget} ${pkg.term}` : 'Custom quote')
  const budgetOption = dur.budget ?? (cat.packageIndex !== null ? inquiry.budgets[cat.packageIndex + 1] : inquiry.budgets[inquiry.budgets.length - 1])

  const planText = useMemo(
    () =>
      [
        `Campaign plan${brandName ? ` for ${brandName}` : ''} (built on the website)`,
        `Category: ${cat.label}`,
        `Goal: ${goalInfo.label} — ${goalInfo.hint}`,
        `Duration: ${dur.label}`,
        `Formats: ${formats.length ? formats.join(', ') : 'Open to recommendation'}`,
        `Suggested package: ${pkg ? pkg.title : 'Custom'}`,
        `Integration idea: ${cat.integration}`,
      ].join('\n'),
    [brandName, cat, goalInfo, dur, formats, pkg],
  )

  const toggleFormat = (f: string) => setFormats((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))

  return (
    <section id="brand-fit" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-14 sm:scroll-mt-24 sm:py-20">
      <div aria-hidden className="pointer-events-none absolute -right-24 top-24 size-[420px] rounded-full bg-crimson/10 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionEyebrow>For Brand Teams</SectionEyebrow>
            <h2 className="mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              {brandName ? (
                <>
                  Where <span className="italic text-gold">{brandName}</span> fits on the show.
                </>
              ) : (
                <>
                  See exactly where <span className="whitespace-nowrap italic text-gold">your brand fits.</span>
                </>
              )}
            </h2>
          </div>
          <p className="max-w-md text-base text-muted">
            Real reach you can verify, the episodes your category would sit beside, and a campaign plan you can send in one tap.
          </p>
        </Reveal>

        {/* Verifiable proof — every number links to its public source */}
        <Reveal className="mt-10">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {verifiableProof.map((p) => (
              <li key={p.label} className="min-w-0">
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full min-h-11 flex-col rounded-2xl border border-white/10 bg-charcoal p-4 transition hover:border-gold/40 sm:p-5"
                >
                  <span className="font-serif text-3xl font-bold text-ink sm:text-4xl">{p.value}</span>
                  <span className="mt-1 text-xs leading-snug text-muted sm:text-sm">{p.label}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-gold/90 group-hover:text-gold">
                    {p.cta} <ArrowUpRight className="size-3.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-white/50">
            <BadgeCheck className="size-3.5 text-emerald-400/80" />
            Audience data as of {audienceAsOf}. Every number links to the public page where you can check it.
          </p>
          <ViralShorts />
        </Reveal>

        {(pastPartners.length > 0 || caseStudies.length > 0 || testimonials.length > 0) && (
          <Reveal className="mt-8 space-y-5">
            {pastPartners.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-white/10 bg-charcoal/60 px-5 py-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Trusted by</span>
                {pastPartners.map((b) => (
                  <span key={b} className="font-serif text-base font-semibold text-ink/70">
                    {b}
                  </span>
                ))}
              </div>
            )}
            {caseStudies.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {caseStudies.map((c) => (
                  <article key={c.brand + c.goal} className="rounded-2xl border border-white/10 bg-charcoal p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gold">{c.category}</p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-ink">{c.brand}</h3>
                    <p className="mt-2 text-sm text-muted">
                      <span className="text-ink/80">Goal:</span> {c.goal} · <span className="text-ink/80">Format:</span> {c.format}
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {c.results.map((r) => (
                        <li key={r} className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                          {r}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}
            {testimonials.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {testimonials.map((t) => (
                  <figure key={t.name} className="rounded-2xl border border-white/10 bg-charcoal p-5">
                    <Quote className="size-5 text-gold" />
                    <blockquote className="mt-2 text-sm leading-relaxed text-ink/85">“{t.quote}”</blockquote>
                    <figcaption className="mt-3 text-xs text-muted">
                      <span className="font-semibold text-ink">{t.name}</span> · {t.role}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </Reveal>
        )}

        {/* Category fit */}
        <Reveal className="mt-12">
          <div className="rounded-3xl border border-white/10 bg-charcoal p-5 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-crimson/15 text-crimson-hover">
                <Target className="size-5" />
              </span>
              <h3 className="font-serif text-2xl font-bold text-ink">Pick your category</h3>
            </div>
            <div role="group" aria-label="Brand category" className="mt-5 flex flex-wrap gap-2">
              {brandCategories.map((c) => (
                <button key={c.key} type="button" aria-pressed={c.key === catKey} onClick={() => setCatKey(c.key)} className={pill(c.key === catKey)}>
                  {c.label}
                </button>
              ))}
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
              <div className="min-w-0">
                <h4 className="font-serif text-2xl font-bold leading-snug text-ink">{cat.label}</h4>
                <p className="mt-3 text-base leading-relaxed text-ink/85">{cat.angle}</p>
                <div className="mt-5 flex gap-3 rounded-2xl border border-gold/20 bg-gold/5 p-4">
                  <Lightbulb className="mt-0.5 size-5 shrink-0 text-gold" />
                  <p className="text-sm leading-relaxed text-ink/85">
                    <span className="font-semibold text-gold">Campaign idea: </span>
                    {cat.integration}
                  </p>
                </div>
                <div className="mt-5 rounded-2xl border border-white/10 bg-obsidian/60 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Recommended package</p>
                  {pkg ? (
                    <p className="mt-1 font-serif text-lg font-bold text-ink">
                      {pkg.title}
                      <span className="ml-2 font-sans text-sm font-semibold text-gold">
                        {pkg.budget} {pkg.term}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1 font-serif text-lg font-bold text-ink">Custom plan · start with a 1-month pilot</p>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Proof from the archive</p>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {proof.map((e) => (
                    <li key={e.id} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenEpisode(e)}
                        className="group flex w-full min-w-0 gap-3 rounded-2xl border border-white/10 bg-obsidian/60 p-2.5 text-left transition hover:border-gold/40"
                      >
                        <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-black sm:w-32">
                          <YouTubeThumb id={e.id} maxres={e.hasMaxresThumb !== false} vertical={e.vertical} className="size-full" />
                          <span className="absolute inset-0 grid place-items-center bg-black/25 opacity-0 transition group-hover:opacity-100">
                            <Play className="size-6 fill-white text-white" />
                          </span>
                        </span>
                        <span className="min-w-0 py-0.5">
                          <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{e.title}</span>
                          <span className="mt-1 block truncate text-xs text-muted">{e.guest ?? 'Nidhi Explained'}</span>
                          {e.badge && (
                            <span className="mt-1.5 inline-block rounded-full bg-crimson/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-crimson-hover">
                              {e.badge}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Campaign planner */}
        <Reveal className="mt-5">
          <div className="grid gap-5 rounded-3xl border border-crimson/30 bg-gradient-to-br from-crimson/15 via-charcoal to-charcoal p-5 sm:p-8 lg:grid-cols-[1.3fr_1fr] lg:gap-8">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-gold/15 text-gold">
                  <Sparkles className="size-5" />
                </span>
                <h3 className="font-serif text-2xl font-bold text-ink">Plan your campaign in 30 seconds</h3>
              </div>

              <fieldset className="mt-6">
                <legend className="text-xs font-semibold text-ink/80">Main goal</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {campaignGoals.map((g) => (
                    <button key={g.key} type="button" aria-pressed={goal === g.key} onClick={() => setGoal(g.key)} className={pill(goal === g.key)} title={g.hint}>
                      {g.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-5">
                <legend className="text-xs font-semibold text-ink/80">Duration</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {campaignDurations.map((d) => (
                    <button key={d.key} type="button" aria-pressed={duration === d.key} onClick={() => setDuration(d.key)} className={pill(duration === d.key)}>
                      <CalendarRange className="size-3.5" /> {d.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-5">
                <legend className="text-xs font-semibold text-ink/80">Formats (pick any)</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {campaignFormats.map((f) => {
                    const on = formats.includes(f)
                    return (
                      <button key={f} type="button" aria-pressed={on} onClick={() => toggleFormat(f)} className={pill(on)}>
                        {on && <Check className="size-3.5" />} {f}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>

            <div className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-obsidian/70 p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Your plan</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                {[
                  ['Category', cat.short],
                  ['Goal', goalInfo.label],
                  ['Duration', dur.label],
                  ['Formats', formats.length ? `${formats.length} selected` : 'Open to recommendation'],
                ].map(([k, val]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-semibold text-ink">{val}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 border-t border-white/10 pt-4">
                <p className="text-xs text-muted">Indicative investment</p>
                <p className="font-serif text-2xl font-bold text-gold">{investment}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSendPlan({
                    ...(brandName ? { company: brandName } : {}),
                    budget: budgetOption,
                    package: packageOptionLabel(cat.packageIndex),
                    message: planText,
                  })
                }
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-crimson px-5 text-sm font-semibold text-white shadow-[0_12px_40px_-12px_rgba(200,16,46,0.9)] transition hover:bg-crimson-hover"
              >
                Send This Plan to Nidhi’s Team <ArrowRight className="size-4" />
              </button>
              <p className="mt-2 text-center text-[11px] text-white/45">Opens the sponsor brief with your plan filled in — add your details and send.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
