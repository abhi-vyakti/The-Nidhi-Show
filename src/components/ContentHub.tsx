import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Clock, ListOrdered, Play, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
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

/** Phones: rows shown under the spotlight before "Show more" (the full list is one tap away). */
const PHONE_ROWS = 5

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

  // The spotlight: the first result, or whichever row the visitor last hovered on desktop.
  const [spotId, setSpotId] = useState<string | null>(null)
  const spot = list.find((e) => e.id === spotId) ?? list[0]
  const spotIndex = spot ? list.indexOf(spot) : -1
  const filterKey = `${track ?? tab}|${format}|${category}|${query.trim().toLowerCase()}`
  // Phones show a short list first; reset whenever the filters change.
  const [expanded, setExpanded] = useState<string | null>(null)
  // Only worth a "Show more" tap if it reveals at least three more rows.
  const showAll = expanded === filterKey || list.length - 1 <= PHONE_ROWS + 2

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

        {/* One swipeable row on phones (saves five rows of chips); wraps from sm up. */}
        <div className="chip-rail no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Filter by category">
          {categories.map((c) => {
            const active = category === c
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={active}
                className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-xs font-semibold transition sm:min-h-9 ${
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

      {/* Spotlight + "Up next" queue, like a broadcast rundown, instead of a long wall of
          cards. Desktop: hover a row to preview it in the spotlight; the queue scrolls inside
          its own column, so the page never gets longer. Phones: the spotlight, then compact rows.
          (Keyed fades only, no Framer `layout`: layout projection restores window scroll and
          would cancel the smooth scroll that binge tracks and nav links start.) */}
      {spot && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-6">
          <Spotlight episode={spot} position={spotIndex + 1} total={list.length} showType={!!track} onOpen={() => onOpen(spot)} />

          <div className={`flex min-w-0 flex-col rounded-3xl border border-white/10 bg-charcoal/60 lg:min-h-0 ${list.length < 2 ? 'max-lg:hidden' : ''}`}>
            <div className="flex items-baseline justify-between gap-3 px-4 pt-4 sm:px-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">Up next</h3>
              <p className="hidden text-[11px] text-white/45 lg:block">Hover to preview · click to play</p>
            </div>
            <div className="relative min-h-0 flex-1">
              <ol className="no-scrollbar flex flex-col gap-1 p-2 sm:p-3 lg:absolute lg:inset-0 lg:overflow-y-auto lg:pb-10">
                {list.map((e, i) => (
                  <QueueRow
                    key={e.id}
                    episode={e}
                    position={i + 1}
                    active={e.id === spot.id}
                    // Phones: the spotlight episode isn't repeated, and long lists start short.
                    hiddenOnPhone={e.id === spot.id || (!showAll && i > PHONE_ROWS)}
                    onPreview={() => setSpotId(e.id)}
                    onOpen={() => onOpen(e)}
                  />
                ))}
              </ol>
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-12 rounded-b-3xl bg-gradient-to-t from-charcoal to-transparent lg:block" />
            </div>
            {!showAll && (
              <button
                type="button"
                onClick={() => setExpanded(filterKey)}
                className="mx-3 mb-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/10 text-sm font-semibold text-ink transition hover:border-gold hover:text-gold lg:hidden"
              >
                Show {list.length - PHONE_ROWS - 1} more <ChevronDown className="size-4" />
              </button>
            )}
          </div>
        </div>
      )}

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

function Spotlight({
  episode: e,
  position,
  total,
  showType,
  onOpen,
}: {
  episode: Episode
  position: number
  total: number
  showType: boolean
  onOpen: () => void
}) {
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-charcoal">
      <motion.div key={e.id} initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
        {/* Nothing sits on the thumbnail: YouTube art carries its own text in every corner. */}
        <button type="button" onClick={onOpen} className="block w-full text-left focus-visible:outline-none" aria-label={`Play ${e.title}`}>
          <span className="relative block aspect-video overflow-hidden bg-black">
            <YouTubeThumb id={e.id} maxres={e.hasMaxresThumb !== false} vertical={e.vertical} eager className="transition duration-500 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
          </span>
        </button>
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {showType && (
              <span className="rounded-md border border-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink/80">
                {e.type === 'podcast' ? 'Podcast' : 'Explained'}
              </span>
            )}
            <span className="rounded-full border border-gold/30 bg-gold/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">{e.category}</span>
            {e.badge && (
              <span className="rounded-full bg-crimson/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-crimson-hover">{e.badge}</span>
            )}
            <span className="ml-auto text-[11px] font-medium tabular-nums text-white/40">
              {String(position).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>
          <h3 className="mt-3 line-clamp-3 font-serif text-2xl font-bold leading-snug text-ink sm:line-clamp-2 sm:text-[1.7rem]">{e.title}</h3>
          <p className="mt-1.5 text-sm text-muted">{e.guest ? `with ${e.guest}` : `${brand.explainerName} • with Nidhi Vasandani`}</p>
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/75 sm:line-clamp-3">{e.summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <button
              type="button"
              onClick={onOpen}
              className="liquid-press inline-flex min-h-12 items-center gap-2 rounded-full bg-crimson px-6 text-sm font-semibold text-white hover:bg-crimson-hover"
            >
              <Play className="size-4 fill-white" /> Play episode
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-white/55">
              <Clock className="size-3.5 text-gold/80" /> {e.duration}
            </span>
            {e.chapters.length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/55">
                <ListOrdered className="size-3.5 text-gold/80" /> {e.chapters.length} chapters
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </article>
  )
}

/** One compact line of the "Up next" queue. Hover (mouse) or keyboard focus previews it. */
function QueueRow({
  episode: e,
  position,
  active,
  hiddenOnPhone,
  onPreview,
  onOpen,
}: {
  episode: Episode
  position: number
  active: boolean
  hiddenOnPhone: boolean
  onPreview: () => void
  onOpen: () => void
}) {
  // A short delay so sweeping the mouse across the list doesn't flicker the spotlight.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <li className={hiddenOnPhone ? 'max-lg:hidden' : undefined}>
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={(ev) => {
          if (ev.pointerType !== 'mouse') return
          clearTimeout(timer.current)
          timer.current = setTimeout(onPreview, 90)
        }}
        onPointerLeave={() => clearTimeout(timer.current)}
        onFocus={(ev) => ev.currentTarget.matches(':focus-visible') && onPreview()}
        aria-label={`Play ${e.title}`}
        aria-current={active ? 'true' : undefined}
        className={`group relative flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors ${
          active ? 'lg:bg-white/[0.07]' : 'hover:bg-white/[0.04]'
        }`}
      >
        <span
          aria-hidden
          className={`absolute inset-y-3 left-0 w-[3px] rounded-full bg-gold transition-opacity max-lg:hidden ${active ? 'opacity-100' : 'opacity-0'}`}
        />
        <span className="hidden w-6 shrink-0 text-center font-serif text-sm tabular-nums text-white/35 sm:block">{position}</span>
        <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-black sm:w-36">
          <YouTubeThumb id={e.id} maxres={false} vertical={e.vertical} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={`line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-gold ${active ? 'lg:text-gold' : 'text-ink'}`}>
            {e.title}
          </span>
          <span className="mt-1 block truncate text-xs text-muted">{e.guest ?? brand.explainerName}</span>
          <span className="mt-1 flex items-center gap-2 text-[11px] font-medium text-white/45">
            <span className="tabular-nums">{e.duration}</span>
            {e.badge && <span className="font-bold uppercase tracking-wider text-crimson-hover">{e.badge}</span>}
          </span>
        </span>
      </button>
    </li>
  )
}
