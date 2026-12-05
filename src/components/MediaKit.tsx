import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Check, Download, FileText, Lock, Play, ShieldCheck, X } from 'lucide-react'
import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { audienceAsOf } from '../data/brandDeals'
import { activePlatforms, audience, brand, findEpisode, mediaKit, platformStats, sponsorPackages, totalFollowers, type Episode } from '../data/showData'
import { useModalBehaviour } from './EpisodeModal'
import { Reveal, SectionEyebrow } from './Reveal'
import { YouTubeThumb } from './YouTubeThumb'

/** Built by scripts/media-kit-pdf.mjs on every deploy, from the same data as the page. */
export const MEDIA_KIT_PDF = './The-Nidhi-Show-Sponsor-Media-Kit-2026.pdf'

export function MediaKit({
  onOpenKit,
  onOpenEpisode,
  onBook,
}: {
  onOpenKit: () => void
  onOpenEpisode: (e: Episode) => void
  onBook: (packageIndex: number) => void
}) {
  return (
    <section id="media-kit" className="relative scroll-mt-20 border-t border-white/10 bg-charcoal/30 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading and intro stacked: side by side, a wrapping heading left the intro stranded
            bottom-right next to an empty block. */}
        <Reveal>
          <SectionEyebrow>Packages</SectionEyebrow>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            One sponsor per category. Read by a voice India already trusts.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            For the length of a deal, no competitor in your category appears on the show, and your read comes from the anchor viewers watched on national TV for twenty years.
          </p>
        </Reveal>

        {/* Phones: all three side by side in one comparison, so they can be weighed at a glance. */}
        <Reveal className="mt-8 md:hidden">
          <PackageCompare onOpenEpisode={onOpenEpisode} onBook={onBook} />
        </Reveal>

        {/* Tablet and desktop: the three packages get the full width, they are what this section sells. */}
        <div className="mt-10 hidden gap-5 md:grid lg:grid-cols-3">
          {sponsorPackages.map((p, i) => (
            <Reveal key={p.title} delay={0.08 * i} className="h-full">
              <PackageCard pkg={p} onOpenEpisode={onOpenEpisode} onBook={() => onBook(i)} />
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">Prices are indicative. Final scope and dates are agreed on a short call.</p>

        <div className="mt-10 grid gap-5 lg:grid-cols-5">
          {/* Audience */}
          <Reveal className="lg:col-span-3">
            <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
              <h3 className="font-serif text-2xl font-bold text-ink">Who watches</h3>
              <dl className="mt-4 grid divide-y divide-white/10 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
                {audience.map((a) => (
                  <div key={a.label} className="py-3.5 sm:border-t sm:border-white/10">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{a.label}</dt>
                    <dd className="mt-1 text-base text-ink/90">{a.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto grid grid-cols-2 gap-3 pt-6 sm:grid-cols-4">
                {mediaKit.scale.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-white/10 bg-obsidian/60 p-4">
                    <p className="font-serif text-2xl font-bold text-ink">{s.value}</p>
                    <p className="text-xs text-muted">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Media kit CTA */}
          <Reveal delay={0.05} className="lg:col-span-2">
            <div className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-crimson/30 bg-gradient-to-br from-crimson/25 via-charcoal to-charcoal p-6 sm:p-8">
              <div>
                <h3 className="font-serif text-2xl font-bold text-ink">The 2026 Sponsor Media Kit</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">One page to forward to your team or your client.</p>
                <ul className="mt-5 space-y-2.5">
                  {['Reach on YouTube, Instagram and Facebook', 'Who watches and how long they stay', 'Brand-safety standards', 'All three packages, with prices'].map((t) => (
                    <li key={t} className="flex gap-3 text-sm text-ink/85">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                <a
                  href={MEDIA_KIT_PDF}
                  download
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-obsidian transition hover:bg-gold"
                >
                  <Download className="size-4" /> Download the PDF
                </a>
                <button
                  type="button"
                  onClick={onOpenKit}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-ink transition hover:border-gold/60 hover:text-gold"
                >
                  <FileText className="size-4" /> Preview it here
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/**
 * The phone view of the packages: one table, a column per package, a row per thing a brand
 * compares (who it's for, exclusivity, episodes, Shorts, extras).
 * REPLACE with the packages: these rows summarise `sponsorPackages[].deliverables` above.
 */
const compareRows: { label: string; values: [string, string, string] }[] = [
  { label: 'Best for', values: ['Hospitals, diagnostics, insurers, wellness', 'Fintech, investing apps, EdTech, upskilling', 'PSUs, defence & aerospace, public campaigns'] },
  { label: 'Category exclusivity', values: ['90 days', '90 days', '6 months'] },
  { label: 'Long-form', values: ['4 episodes with a 60–90s host read', '6 episodes with a host read', '3 title-partner specials + 1 branded panel'] },
  { label: 'Shorts / Reels', values: ['6', '8', '10'] },
  { label: 'Also included', values: ['Doctor-led myth-busting segment', '2 Nidhi Explained briefings + 2 community posts', 'Independence & Republic Day features + quarterly report'] },
]

function PackageCompare({ onOpenEpisode, onBook }: { onOpenEpisode: (e: Episode) => void; onBook: (packageIndex: number) => void }) {
  const cols = 'grid grid-cols-3 divide-x divide-white/10'
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-charcoal">
      {/* Name and price */}
      <div className={`${cols} border-b border-white/10 bg-obsidian/50`}>
        {sponsorPackages.map((p) => (
          <div key={p.title} className="flex min-w-0 flex-col px-2.5 pb-3 pt-4">
            <h3 className="font-serif text-[13px] font-bold leading-tight text-ink">{p.title.replace(/ Partner$/, '')}</h3>
            <p className="mt-auto whitespace-nowrap pt-2 font-serif text-[17px] font-bold leading-none text-gold [font-variant-numeric:lining-nums] min-[400px]:text-xl">{p.budget}</p>
            <p className="mt-1 text-[11px] text-muted">{p.term}</p>
          </div>
        ))}
      </div>

      {/* The kind of conversation each read runs in */}
      <div className={cols}>
        {sponsorPackages.map((p) => {
          const ep = findEpisode(p.episodeId)
          return (
            <div key={p.title} className="min-w-0 p-2">
              {ep && (
                <button
                  type="button"
                  onClick={() => onOpenEpisode(ep)}
                  aria-label={`Play a sample episode: ${ep.title}, with ${ep.guest}`}
                  className="group block w-full text-left"
                >
                  <span className="relative block aspect-video overflow-hidden rounded-lg bg-black">
                    <span className="absolute inset-0">
                      <YouTubeThumb id={ep.id} maxres={false} />
                    </span>
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-muted group-hover:text-gold">
                    <Play className="size-2.5 fill-current" /> Sample episode
                  </span>
                </button>
              )}
            </div>
          )
        })}
      </div>

      {compareRows.map((r) => (
        <div key={r.label} className="border-t border-white/10">
          <p className="px-2.5 pt-2.5 text-[10px] font-bold uppercase tracking-wider text-gold/80">{r.label}</p>
          <div className={cols}>
            {r.values.map((v, i) => (
              <p key={i} className="min-w-0 px-2.5 pb-2.5 pt-1 text-[12px] leading-snug text-ink/85">
                {v}
              </p>
            ))}
          </div>
        </div>
      ))}

      <p className="border-t border-white/10 px-2.5 py-2 text-[11px] text-muted">Every package: pinned links with UTM tracking.</p>

      <div className={`${cols} border-t border-white/10`}>
        {sponsorPackages.map((p, i) => (
          <div key={p.title} className="p-2">
            <button
              type="button"
              onClick={() => onBook(i)}
              aria-label={`Book the ${p.title} package`}
              className="liquid-press inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-full border border-white/15 text-xs font-semibold text-ink hover:border-crimson hover:bg-crimson hover:text-white"
            >
              Book <ArrowRight className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * One package: a real episode on top (the kind of conversation the read runs in), then who
 * it is for, the price, exclusivity, what is included, and a button that opens the sponsor
 * brief with this package picked. Below lg the card lies on its side, episode on the left.
 */
function PackageCard({
  pkg: p,
  onOpenEpisode,
  onBook,
}: {
  pkg: (typeof sponsorPackages)[number]
  onOpenEpisode: (e: Episode) => void
  onBook: () => void
}) {
  const ep = findEpisode(p.episodeId)
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-charcoal transition duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-2xl hover:shadow-black/60 md:flex-row lg:flex-col">
      {ep && (
        <button
          type="button"
          onClick={() => onOpenEpisode(ep)}
          aria-label={`Play episode: ${ep.title}, with ${ep.guest}`}
          className="flex w-full shrink-0 flex-col self-start text-left md:w-2/5 md:pb-6 md:pl-6 md:pt-6 lg:w-full lg:p-0"
        >
          <span className="relative block aspect-video w-full overflow-hidden md:rounded-2xl lg:rounded-none">
            <span className="absolute inset-0">
              <YouTubeThumb id={ep.id} maxres={ep.hasMaxresThumb !== false} className="transition duration-500 group-hover:scale-[1.03]" />
            </span>
            <span aria-hidden className="liquid-glass absolute right-3 top-3 grid size-11 place-items-center rounded-full transition-[scale] duration-[600ms] ease-spring [--lg-dim:50%] group-hover:scale-110 motion-reduce:group-hover:scale-100">
              <Play className="ml-0.5 size-4 fill-white text-white" />
            </span>
          </span>
          {/* The kind of conversation the read sits in, said plainly. */}
          <span className="block border-b border-white/10 bg-obsidian/60 px-6 py-3 sm:px-7 md:rounded-none md:border-b-0 md:bg-transparent md:px-0 lg:border-b lg:bg-obsidian/60 lg:px-7">
            <span className="block text-xs text-muted">Your read runs in conversations like this one with</span>
            <span className="mt-0.5 block truncate text-sm font-semibold text-ink">{ep.guest}</span>
          </span>
        </button>
      )}

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="font-serif text-2xl font-bold leading-tight text-ink">{p.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.forBrands}</p>

        <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
          <span className="font-serif text-4xl font-bold leading-none text-gold [font-variant-numeric:lining-nums]">{p.budget}</span>
          <span className="text-sm text-muted">{p.term}</span>
        </p>
        <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/25 bg-gold/[0.06] px-3 py-1 text-xs font-semibold text-gold">
          <Lock className="size-3" /> {p.exclusivity[0].toUpperCase() + p.exclusivity.slice(1)}
        </p>

        <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
          {p.deliverables.map((d) => (
            <li key={d} className="flex gap-3 text-sm leading-relaxed text-ink/80">
              <Check className="mt-0.5 size-4 shrink-0 text-gold" />
              {d}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-7">
          <button
            type="button"
            onClick={onBook}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-ink transition hover:border-crimson hover:bg-crimson hover:text-white group-hover:border-crimson/60"
          >
            Book this category <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </article>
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
        <div className="liquid-bar sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-2 sm:px-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Sponsor Media Kit • 2026</p>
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
            The Nidhi Show × your brand
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Long-form Hindi &amp; Hinglish conversations hosted by a veteran prime-time anchor, with the reach of a {totalFollowers} community across YouTube ({platformStats.youtube}), Instagram ({platformStats.instagram}) and Facebook ({platformStats.facebook} page, {platformStats['facebook-profile']} profile).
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
            <a
              href={MEDIA_KIT_PDF}
              download
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-ink transition hover:border-gold hover:text-gold"
            >
              <Download className="size-4" /> Download 1-Page Media Kit (PDF)
            </a>
            <button
              type="button"
              onClick={onRequestDeck}
              className="inline-flex min-h-12 items-center justify-center gap-2 liquid-press rounded-full bg-crimson px-6 text-sm font-semibold text-white transition hover:bg-crimson-hover"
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
 * Single-page A4 media kit, the source of the downloadable PDF (scripts/media-kit-pdf.mjs
 * prints it with headless Chrome on every deploy). Hidden on screen; in print, everything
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
        Republic Bharat, ABP News, Zee News, India News / NewsX and Sahara Samay), now independent and digital-first. 137M+ YouTube views; top Nidhi Explained briefing: 711K+ views.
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
                <span className="font-semibold">{a.label}:</span> {a.value}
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
              <p className="mt-0.5 text-[8.5pt] text-neutral-600">{p.forBrands}</p>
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
