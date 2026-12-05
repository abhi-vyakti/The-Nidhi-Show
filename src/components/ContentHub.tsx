import { AnimatePresence, motion } from 'framer-motion'
import { FileText, ListOrdered, Play, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  bingeTracks,
  brand,
  categories,
  episodes,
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

const tabs: { id: ContentType; label: string; sub: string }[] = [
  { id: 'podcast', label: 'The Nidhi Show', sub: 'Podcasts' },
  { id: 'explainer', label: brand.explainerName, sub: '5-Min' },
]

export function ContentHub({ tab, onTab, track, onClearTrack, onOpen }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | Category>('All')

  const trackInfo = track ? bingeTracks.find((t) => t.id === track) : null
  const trackCounts = useMemo(() => {
    const items = track ? episodes.filter((e) => e.track === track) : []
    const pods = items.filter((e) => e.type === 'podcast').length
    return { pods, explainers: items.length - pods }
  }, [track])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return episodes
      .filter((e) => (track ? e.track === track : e.type === tab))
      .filter((e) => category === 'All' || e.category === category)
      .filter((e) =>
        q
          ? [e.title, e.guest ?? '', e.category, e.summary].some((field) => field.toLowerCase().includes(q))
          : true,
      )
  }, [tab, track, category, query])

  const resetFilters = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <section id="content-hub" className="relative mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:scroll-mt-24 sm:px-6 sm:py-28">
      <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionEyebrow>The Content Hub</SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Long-form depth. <span className="italic text-gold">5-minute clarity.</span>
          </h2>
        </div>

        {/* Segmented switch */}
        <div
          role="tablist"
          aria-label="Content format"
          className="relative grid w-full grid-cols-2 rounded-full border border-white/10 bg-charcoal p-1 sm:w-auto"
        >
          {tabs.map((t) => {
            const active = !track && tab === t.id
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTab(t.id)}
                className={`relative z-10 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors sm:px-6 ${
                  active ? 'text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hub-tab-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-crimson shadow-[0_8px_24px_-8px_rgba(200,16,46,0.8)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="whitespace-nowrap">{t.label}</span>
                <span className={`ml-1.5 hidden text-xs font-medium sm:inline ${active ? 'text-white/70' : 'text-white/35'}`}>
                  ({t.sub})
                </span>
              </button>
            )
          })}
        </div>
      </Reveal>

      {/* Track banner */}
      <AnimatePresence>
        {trackInfo && (
          // No height:'auto' animation here — Framer measures auto heights by
          // restoring window.scrollY, which would cancel the smooth scroll to this hub.
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/10 via-charcoal to-charcoal px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">
                <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.22em] text-gold">Binge Track</span>
                <span className="font-serif text-lg font-semibold text-ink">{trackInfo.title}</span>
                <span className="ml-2">
                  {`· ${trackCounts.pods} podcast${trackCounts.pods === 1 ? '' : 's'} · ${trackCounts.explainers} briefing${
                    trackCounts.explainers === 1 ? '' : 's'
                  } across both formats`}
                </span>
              </p>
              <button
                type="button"
                onClick={onClearTrack}
                className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-ink transition hover:border-crimson hover:text-crimson-hover sm:self-auto"
              >
                <X className="size-3.5" /> Clear Track
              </button>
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
            className="w-full rounded-full border border-white/10 bg-charcoal py-3.5 pl-11 pr-11 text-base text-ink placeholder:text-white/35 focus:border-gold/50 focus:outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white/5 hover:text-ink"
            >
              <X className="size-4" />
            </button>
          )}
        </label>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by category">
          {categories.map((c) => {
            const active = category === c
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={active}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition ${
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

      <p className="mt-6 text-xs text-muted" aria-live="polite">
        Showing <span className="font-semibold text-ink">{list.length}</span>{' '}
        {track ? 'episodes in this track' : tab === 'podcast' ? 'podcast episodes' : 'Nidhi Explained briefings'}
      </p>

      {/* Grid */}
      {/* Keyed crossfade instead of per-card `layout` animations: Framer's layout
          projection restores window scroll on commit, which would cancel the
          smooth scroll that binge tracks / nav links trigger. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${track ?? tab}|${category}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {list.map((e, i) => (
            <EpisodeCard key={e.id} index={i} episode={e} showType={!!track} onOpen={() => onOpen(e)} />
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
            className="mt-5 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-ink hover:border-gold hover:text-gold"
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
  index,
  showType,
  onOpen,
}: {
  episode: Episode
  index: number
  showType: boolean
  onOpen: () => void
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-charcoal transition-colors hover:border-white/20"
    >
      <button type="button" onClick={onOpen} className="flex h-full flex-col text-left" aria-label={`Play ${e.title}`}>
        {/* Thumbnail: native 16:9 image, only the play button + duration overlaid so
            guest faces and thumbnail headlines are never covered or cropped. */}
        <div className="relative aspect-video overflow-hidden bg-black">
          <YouTubeThumb id={e.id} maxres={e.hasMaxresThumb !== false} className="size-full object-cover transition duration-500 group-hover:brightness-110" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="glass grid size-12 place-items-center rounded-full border border-white/25 opacity-90 transition duration-300 group-hover:scale-110 group-hover:border-crimson group-hover:bg-crimson group-hover:opacity-100">
              <Play className="ml-0.5 size-4 fill-white text-white" />
            </span>
          </span>
          <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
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
            {e.views && (
              <span className="rounded-full bg-crimson/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-crimson-hover">
                {e.views}
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-ink transition group-hover:text-white">
            {e.title}
          </h3>
          <p className="mt-1.5 text-sm text-muted">{e.guest ? `with ${e.guest}` : `${brand.explainerName} • with Nidhi Vasandani`}</p>
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-[11px] font-medium text-white/50">
            <span className="inline-flex items-center gap-1.5">
              <ListOrdered className="size-3.5 text-gold/80" /> {e.chapters.length} chapters
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 text-gold/80" /> Show Notes Included
            </span>
          </div>
        </div>
      </button>
    </motion.article>
  )
}
