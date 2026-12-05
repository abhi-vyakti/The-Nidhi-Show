import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarRange, Check, Lightbulb, Play, Quote } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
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
import { scrollToId } from '../lib/scroll'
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
  const catCard = useRef<HTMLDivElement>(null)
  /** Phones: keep the chosen chip centred in the swipe row and the whole answer in view. */
  const pickCategory = (key: BrandCategoryKey, chip: HTMLElement) => {
    setCatKey(key)
    if (window.matchMedia('(min-width: 640px)').matches) return
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto'
    chip.scrollIntoView({ behavior: smooth, block: 'nearest', inline: 'center' })
    const top = catCard.current?.getBoundingClientRect().top ?? 0
    if (top < 0 || top > 120) catCard.current?.scrollIntoView({ behavior: smooth, block: 'start' })
  }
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
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionEyebrow>For brands</SectionEyebrow>
            <h2 className="mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              {brandName ? (
                <>
                  Where {brandName} fits on the show.
                </>
              ) : (
                <>
                  Check the numbers yourself.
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
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Trusted by</span>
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
          <div ref={catCard} className="scroll-mt-[4.5rem] rounded-3xl border border-white/10 bg-charcoal p-4 sm:scroll-mt-24 sm:p-8">
            <h3 className="font-serif text-xl font-bold text-ink sm:text-2xl">Pick your category</h3>
            {/* Phones: one swipeable row, so the answer starts right under it. Wraps from sm up. */}
            <div role="group" aria-label="Brand category" className="chip-rail no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0">
              {brandCategories.map((c) => (
                <button key={c.key} type="button" aria-pressed={c.key === catKey} onClick={(ev) => pickCategory(c.key, ev.currentTarget)} className={`shrink-0 whitespace-nowrap ${pill(c.key === catKey)}`}>
                  {c.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-5 sm:mt-7 sm:gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
              <div className="min-w-0">
                <h4 className="hidden font-serif text-2xl font-bold leading-snug text-ink sm:block">{cat.label}</h4>
                <p className="text-[15px] leading-relaxed text-ink/85 sm:mt-3 sm:text-base">{cat.angle}</p>
                <div className="mt-4 flex gap-3 rounded-2xl border border-gold/20 bg-gold/5 p-4 sm:mt-5">
                  <Lightbulb className="mt-0.5 size-5 shrink-0 text-gold" />
                  <p className="text-sm leading-relaxed text-ink/85">
                    <span className="font-semibold text-gold">Campaign idea: </span>
                    {cat.integration}
                  </p>
                </div>
                <a
                  href="#media-kit"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToId('media-kit')
                  }}
                  className="group mt-4 flex items-center justify-between gap-3 rounded-2xl sm:mt-5 sm:gap-4 border border-white/10 bg-obsidian/60 p-4 transition hover:border-gold/40"
                >
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">Recommended package</span>
                    <span className="mt-1 block font-serif text-lg font-bold text-ink">{pkg ? pkg.title : 'Custom plan · start with a 1-month pilot'}</span>
                    {pkg && (
                      <span className="mt-0.5 block text-sm text-muted">
                        <span className="font-semibold text-gold">{pkg.budget}</span> {pkg.term}
                      </span>
                    )}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-ink transition group-hover:text-gold">
                    <span className="hidden sm:inline">See what’s included</span>
                    <ArrowRight className="size-5 transition group-hover:translate-x-0.5 sm:size-4" aria-label="See what’s included" />
                  </span>
                </a>
              </div>

              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Proof from the archive</p>
                  <p className="text-xs text-muted">Tap to watch</p>
                </div>
                {/* Video cards at a true 16:9, so YouTube thumbnails are never cropped. With an odd
                    count the first card spans the row. */}
                {/* Phones: compact rows (thumbnail left). From sm up: 16:9 video cards. */}
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 sm:gap-3">
                  {proof.map((e, i) => (
                    <li key={e.id} className={`min-w-0 ${proof.length % 2 === 1 && i === 0 ? 'sm:col-span-2' : ''} ${i >= 2 ? 'max-sm:hidden' : ''}`}>
                      <button
                        type="button"
                        onClick={() => onOpenEpisode(e)}
                        aria-label={`Play: ${e.title}`}
                        className="group flex h-full w-full min-w-0 items-center overflow-hidden rounded-2xl border border-white/10 bg-obsidian/60 text-left transition hover:-translate-y-0.5 hover:border-gold/40 sm:flex-col sm:items-stretch"
                      >
                        <span className="relative block aspect-video w-28 shrink-0 overflow-hidden bg-black sm:w-full">
                          <span className="absolute inset-0">
                            <YouTubeThumb id={e.id} maxres={e.hasMaxresThumb !== false} vertical={e.vertical} className="transition duration-500 group-hover:scale-[1.03]" />
                          </span>
                          <span aria-hidden className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/30">
                            <span className="grid size-12 place-items-center rounded-full bg-crimson/90 opacity-0 shadow-lg transition group-hover:opacity-100">
                              <Play className="ml-0.5 size-5 fill-white text-white" />
                            </span>
                          </span>
                          {e.badge && (
                            <span className="liquid-glass absolute left-2 top-2 hidden rounded-full sm:inline px-2.5 py-0.5 text-[11px] font-semibold text-ink [--lg-dim:62%]">
                              {e.badge}
                            </span>
                          )}
                          {e.duration && (
                            <span className="liquid-glass absolute bottom-2 right-2 hidden rounded-full sm:inline px-2 py-0.5 text-[11px] font-semibold text-ink [--lg-dim:62%] [font-variant-numeric:tabular-nums]">
                              {e.duration}
                            </span>
                          )}
                        </span>
                        <span className="block min-w-0 px-3 py-2 sm:p-3.5">
                          <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:text-gold">{e.title}</span>
                          <span className="mt-1 block truncate text-xs text-muted">
                            {e.guest ?? 'Nidhi Explained'}
                            {/* The thumbnail is too small for overlays on phones, so the runtime moves here. */}
                            {e.duration && <span className="tabular-nums sm:hidden"> · {e.duration}</span>}
                          </span>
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
          {/* Phones: goal and duration are one-row three-way switches, formats a swipe row and
              the plan a 2x2 grid, so the whole planner fits one screen. From sm up: unchanged. */}
          <div className="grid gap-4 rounded-3xl border border-crimson/30 bg-gradient-to-br from-crimson/15 via-charcoal to-charcoal p-4 sm:gap-5 sm:p-8 lg:grid-cols-[1.3fr_1fr] lg:gap-8">
            <div className="min-w-0">
              <h3 className="font-serif text-xl font-bold text-ink sm:text-2xl">Plan your campaign in 30 seconds</h3>

              <fieldset className="mt-4 min-w-0 sm:mt-6">
                <legend className="text-xs font-semibold text-ink/80">Main goal</legend>
                <div className="mt-2 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  {campaignGoals.map((g) => (
                    <button key={g.key} type="button" aria-pressed={goal === g.key} onClick={() => setGoal(g.key)} className={`${pill(goal === g.key)} max-sm:justify-center max-sm:px-1.5 max-sm:text-xs`} title={g.hint}>
                      <span className="sm:hidden">{g.key === 'action' ? 'Leads' : g.label}</span>
                      <span className="hidden sm:inline">{g.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-4 min-w-0 sm:mt-5">
                <legend className="text-xs font-semibold text-ink/80">Duration</legend>
                <div className="mt-2 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  {campaignDurations.map((d) => (
                    <button key={d.key} type="button" aria-pressed={duration === d.key} onClick={() => setDuration(d.key)} className={`${pill(duration === d.key)} max-sm:justify-center max-sm:px-1.5 max-sm:text-xs`}>
                      <CalendarRange className="hidden size-3.5 sm:block" />
                      <span className="sm:hidden">{d.key === 'pilot' ? '1-mo pilot' : d.key === 'quarter' ? 'Quarter' : 'Half-year'}</span>
                      <span className="hidden sm:inline">{d.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-4 min-w-0 sm:mt-5">
                <legend className="text-xs font-semibold text-ink/80">
                  Formats (pick any)
                  <span className="font-normal text-muted sm:hidden"> · {formats.length} picked, swipe for more</span>
                </legend>
                <div className="chip-rail no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                  {campaignFormats.map((f) => {
                    const on = formats.includes(f)
                    return (
                      <button key={f} type="button" aria-pressed={on} onClick={() => toggleFormat(f)} className={`shrink-0 whitespace-nowrap ${pill(on)}`}>
                        {on && <Check className="size-3.5" />} {f}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>

            <div className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-obsidian/70 p-4 sm:p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Your plan</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:block sm:space-y-2.5">
                {[
                  ['Category', cat.short],
                  ['Goal', goalInfo.label],
                  ['Duration', dur.label],
                  ['Formats', formats.length ? `${formats.length} selected` : 'Open to recommendation'],
                ].map(([k, val]) => (
                  <div key={k} className="min-w-0 sm:flex sm:justify-between sm:gap-4">
                    <dt className="text-[11px] text-muted sm:text-sm">{k}</dt>
                    <dd className="truncate font-semibold text-ink sm:text-right">{val}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 border-t border-white/10 pt-3 sm:mt-4 sm:pt-4">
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
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 liquid-press rounded-full bg-crimson px-5 text-sm font-semibold text-white transition hover:bg-crimson-hover sm:mt-5"
              >
                Send This Plan to Nidhi’s Team <ArrowRight className="size-4" />
              </button>
              <p className="mt-2 text-center text-[11px] text-white/45">Opens the sponsor brief with your plan filled in. Add your details and send.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
