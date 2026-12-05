import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ListOrdered, Play, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  bingeTracks,
  brand,
  categories,
  episodes,
  podcastPlaylist,
  type Category,
  type ContentType,
  type Episode,
  type TrackId,
} from '../data/showData'
import { Reveal, SectionEyebrow } from './Reveal'
import { YouTubeThumb } from './YouTubeThumb'

type Props = {
  tab: ContentType
  onTab: (t: ContentType) => void
  track: TrackId | null
  onClearTrack: () => void
  onOpen: (e: Episode) => void
}

type TrackFormat = 'all' | ContentType

const tabs: { id: ContentType; label: string; sub: string }[] = [
  { id: 'podcast', label: 'The Nidhi Show', sub: 'Podcasts' },
  { id: 'explainer', label: brand.explainerName, sub: '5-Min' },
]

const trackFormats: { id: TrackFormat; label: string }[] = [
  { id: 'all', label: 'All Formats' },
  { id: 'podcast', label: 'Podcasts' },
  { id: 'explainer', label: brand.explainerName },
]

/** Cards in the first rows load eagerly so fast scrolls never flash empty boxes. */
const EAGER_CARDS = 6

export function ContentHub({ tab, onTab, track, onClearTrack, onOpen }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | Category>('All')
  // Format filter inside an active binge track; resets whenever a new track is picked.
  const [trackFormat, setTrackFormat] = useState<{ track: TrackId | null; format: TrackFormat }>({ track: null, format: 'all' })
  const format: TrackFormat = trackFormat.track === track ? trackFormat.format : 'all'

  const trackInfo = track ? bingeTracks.find((t) => t.id === track) : null
  const trackCounts = useMemo(() => {
    const items = track ? episodes.filter((e) => e.track === track) : []
    const pods = items.filter((e) => e.type === 'podcast').length
    return { pods, explainers: items.length - pods }
  }, [track])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return episodes
      .filter((e) => (track ? e.track === track && (format === 'all' || e.type === format) : e.type === tab))
      .filter((e) => category === 'All' || e.category === category)
      .filter((e) =>
        q ? [e.title, e.guest ?? '', e.category, e.summary].some((field) => field.toLowerCase().includes(q)) : true,
      )
  }, [tab, track, format, category, query])

  const resetFilters = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <section id="content-hub" className="relative mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:scroll-mt-24 sm:px-6 sm:py-20">
      <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <SectionEyebrow>Episodes</SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            {/* Keep the hyphenated words whole so a line never ends on "five-". */}
            <span className="whitespace-nowrap">Hour-long</span> conversations,{' '}
            <span className="whitespace-nowrap">five-minute</span> explainers
          </h2>
        </div>

        {trackInfo ? (
          <p className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-gold/40 bg-gold/10 px-4 text-xs font-semibold uppercase tracking-[0.16em] text-gold lg:self-auto">
            Filtered by track
          </p>
        ) : (
          /* Segmented switch — labels never wrap; parenthetical sublabels only at xl+. */
          <div
            role="tablist"
            aria-label="Content format"
            className="relative grid w-full shrink-0 grid-cols-2 rounded-full border border-white/10 bg-charcoal p-1 sm:w-auto"
          >
            {tabs.map((t) => {
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onTab(t.id)}
                  className={`relative z-10 inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors sm:px-6 ${
                    active ? 'text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hub-tab-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-crimson"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  {t.label}
                  <span className={`ml-1.5 hidden text-xs font-medium xl:inline ${active ? 'text-white/70' : 'text-white/35'}`}>({t.sub})</span>
                </button>
              )
            })}
          </div>
        )}
      </Reveal>

      {/* Active binge track bar: format mini-filter + exit. (No height:auto animation — it
          would make Framer restore window.scrollY and cancel the smooth scroll here.) */}
      <AnimatePresence>
        {trackInfo && (
          <motion.div initial={{ opacity: 1, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/10 via-charcoal to-charcoal p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
              <p className="min-w-0 text-sm text-muted">
                <span className="mr-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold">Binge Track</span>
                <span className="font-serif text-lg font-semibold text-ink">{trackInfo.title}</span>
                <span className="ml-2">
                  {`· ${trackCounts.pods} podcast${trackCounts.pods === 1 ? '' : 's'} · ${trackCounts.explainers} briefing${
                    trackCounts.explainers === 1 ? '' : 's'
                  }`}
                </span>
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div role="group" aria-label="Format within this track" className="grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-obsidian/70 p-1">
                  {trackFormats.map((f) => {
                    const active = format === f.id
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTrackFormat({ track, format: f.id })}
                        className={`relative z-10 inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors sm:px-4 ${
                          active ? 'text-obsidian' : 'text-muted hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="track-format-pill"
                            className="absolute inset-0 -z-10 rounded-full bg-gold"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          />
                        )}
                        {f.label}
                      </button>
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={onClearTrack}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/15 px-4 text-xs font-semibold text-ink transition hover:border-crimson hover:text-crimson-hover"
                >
                  <X className="size-3.5" /> Clear Track
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search + filters */}
      <div className="mt-8 flex flex-col gap-4">
        <label className="relative block">
          <span className="sr-only">Search episodes</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by guest, title, category or topic…"
            className="min-h-12 w-full rounded-full border border-white/10 bg-charcoal py-3 pl-11 pr-12 text-base text-ink placeholder:text-white/35 focus:border-gold/50 focus:outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white/5 hover:text-ink"
            >
              <X className="size-4" />
            </button>
          )}
        </label>

        {/* Every category is visible and tappable at every width — no hidden scroll. */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {categories.map((c) => {
            const active = category === c
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={active}
                className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 text-xs font-semibold transition sm:min-h-9 ${
                  active
                    ? 'border-gold bg-gold text-obsidian'
                    : 'border-white/10 bg-white/[0.02] text-muted hover:border-white/25 hover:text-ink'
                }`}
              >
                {c}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-xs text-muted" aria-live="polite">
          Showing <span className="font-semibold text-ink">{list.length}</span>{' '}
          {track ? 'episodes in this track' : tab === 'podcast' ? 'podcast episodes' : 'Nidhi Explained briefings'}
        </p>
        <a
          href={podcastPlaylist.url}
          target="_blank"
          rel="noreferrer"
          className="-my-2 inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-gold transition hover:text-ink"
        >
          All {podcastPlaylist.count} episodes on YouTube <ArrowUpRight className="size-3.5" />
        </a>
      </div>

      {/* Keyed crossfade instead of per-card `layout` animations: Framer's layout
          projection restores window scroll on commit, which would cancel the
          smooth scroll that binge tracks / nav links trigger. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${track ?? tab}|${format}|${category}`}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {list.map((e, i) => (
            <EpisodeCard key={e.id} eager={i < EAGER_CARDS} episode={e} showType={!!track} onOpen={() => onOpen(e)} />
          ))}
        </motion.div>
      </AnimatePresence>

      {list.length === 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center">
          <p className="font-serif text-2xl text-ink">No episodes match that yet.</p>
          <p className="mt-2 text-sm text-muted">Try another keyword or category.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-ink hover:border-gold hover:text-gold"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  )
}

function EpisodeCard({
  episode: e,
  eager,
  showType,
  onOpen,
}: {
  episode: Episode
  eager: boolean
  showType: boolean
  onOpen: () => void
}) {
  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-charcoal transition duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-2xl hover:shadow-black/60 focus-within:border-gold/50 motion-reduce:hover:translate-y-0">
      <button type="button" onClick={onOpen} className="flex h-full flex-col text-left focus-visible:outline-none" aria-label={`Play ${e.title}`}>
        {/* Thumbnail: nothing over the centre — play + duration pills sit on the bottom
            edge so guest faces and headline text stay fully visible. */}
        <div className="relative aspect-video overflow-hidden bg-black">
          <YouTubeThumb
            id={e.id}
            maxres={e.hasMaxresThumb !== false}
            vertical={e.vertical}
            eager={eager}
            className="transition duration-500 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
          />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/50 to-transparent" />
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-crimson/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg shadow-black/40 transition group-hover:bg-crimson-hover">
            <Play className="size-3 fill-white" /> Play
          </span>
          <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white">
            {e.duration}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {showType && (
              <span className="rounded-md border border-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink/80">
                {e.type === 'podcast' ? 'Podcast' : 'Explained'}
              </span>
            )}
            <span className="rounded-full border border-gold/30 bg-gold/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
              {e.category}
            </span>
            {e.badge && (
              <span className="rounded-full bg-crimson/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-crimson-hover">
                {e.badge}
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 min-h-[3.25rem] font-serif text-lg font-semibold leading-snug text-ink transition group-hover:text-gold">
            {e.title}
          </h3>
          <p className="mt-1.5 text-sm text-muted">{e.guest ? `with ${e.guest}` : `${brand.explainerName} • with Nidhi Vasandani`}</p>
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-[11px] font-medium text-white/50">
            {e.chapters.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <ListOrdered className="size-3.5 text-gold/80" /> {e.chapters.length} chapters
              </span>
            )}
          </div>
        </div>
      </button>
    </article>
  )
}
