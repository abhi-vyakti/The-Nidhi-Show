import { AnimatePresence, motion } from 'framer-motion'
import { Check, Clock, ExternalLink, Link2, ListOrdered, Play, X } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { brand, embedUrl, getPlatform, watchUrl, type Episode, youtubeSubscribeUrl } from '../data/showData'
import { copyText } from '../lib/scroll'
import { SpotifyIcon, YouTubeIcon } from './PlatformIcons'

type Props = {
  episode: Episode | null
  initialSeconds?: number
  onClose: () => void
}

export function EpisodeModal({ episode, initialSeconds = 0, onClose }: Props) {
  return createPortal(
    <AnimatePresence>
      {episode && <ModalBody key={episode.id} episode={episode} initialSeconds={initialSeconds} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  )
}

let openModals = 0
let savedOverflow = ''

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'

/**
 * Shared dialog behaviour: scroll lock, Escape to close, initial focus, focus restore,
 * and a real focus trap. Modals render in a portal on <body>, so while one is open the
 * whole app root is made `inert` (unfocusable, unclickable, hidden from AT) and Tab /
 * Shift+Tab cycle strictly through the dialog's own controls.
 */
export function useModalBehaviour(
  onClose: () => void,
  focusRef: RefObject<HTMLElement | null>,
  containerRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    // Reference-counted so overlapping open/close (e.g. one dialog exiting while another
    // mounts) never leaves the page scroll-locked or inert.
    const root = document.getElementById('root')
    if (openModals++ === 0) {
      savedOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      root?.setAttribute('inert', '')
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const box = containerRef.current
      if (!box) return
      const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement as HTMLElement | null
      const inside = !!active && box.contains(active)
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }
    // Belt and braces: if focus ever lands outside the dialog, pull it back in.
    const onFocusIn = (e: FocusEvent) => {
      const box = containerRef.current
      if (box && e.target instanceof Node && !box.contains(e.target)) focusRef.current?.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocusIn)
    const previouslyFocused = document.activeElement as HTMLElement | null
    focusRef.current?.focus({ preventScroll: true })
    return () => {
      if (--openModals === 0) {
        document.body.style.overflow = savedOverflow
        root?.removeAttribute('inert')
      }
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocusIn)
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [onClose, focusRef, containerRef])
}

function ModalBody({ episode: e, initialSeconds, onClose }: { episode: Episode; initialSeconds: number; onClose: () => void }) {
  const [start, setStart] = useState(initialSeconds)
  const [seekCount, setSeekCount] = useState(0)
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useModalBehaviour(onClose, closeRef, scrollRef)

  useEffect(() => {
    if (shareState === 'idle') return
    const t = setTimeout(() => setShareState('idle'), 2200)
    return () => clearTimeout(t)
  }, [shareState])

  const seek = (seconds: number) => {
    setStart(seconds)
    setSeekCount((n) => n + 1)
    // On stacked (mobile) layout, bring the player back into view.
    if (window.matchMedia('(max-width: 1023px)').matches) {
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const share = async () => {
    const url = watchUrl(e.id)
    if (await copyText(url)) return setShareState('copied')
    // Clipboard blocked (e.g. insecure context or unfocused document): try the native share sheet.
    if (navigator.share) {
      try {
        await navigator.share({ title: e.title, url })
        return
      } catch {
        /* user dismissed or unsupported */
      }
    }
    setShareState('failed')
  }

  const spotify = getPlatform('spotify')
  const activeChapter = [...e.chapters].reverse().find((c) => start >= c.seconds)

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6 lg:p-10 print:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="episode-modal-title"
    >
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <motion.div
        ref={scrollRef}
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.98 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-full w-full max-w-6xl overflow-y-auto overscroll-contain bg-charcoal shadow-2xl ring-1 ring-white/10 sm:h-auto sm:max-h-full sm:rounded-3xl"
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-charcoal/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <span className="hidden shrink-0 rounded-full bg-crimson/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-crimson-hover sm:inline">
            {e.type === 'podcast' ? 'The Nidhi Show' : brand.explainerName}
          </span>
          <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{e.title}</p>
          {/* YouTube actions live in the sticky header so they're on screen the whole time. */}
          <a
            href={watchUrl(e.id, start)}
            target="_blank"
            rel="noreferrer"
            className="hidden min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs font-semibold text-ink transition hover:border-gold hover:text-gold md:inline-flex"
          >
            Watch on YouTube <ExternalLink className="size-3.5 opacity-70" />
          </a>
          <a
            href={youtubeSubscribeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-crimson px-3.5 text-xs font-semibold text-white transition hover:bg-crimson-hover sm:min-h-10 sm:px-4"
          >
            <YouTubeIcon className="size-4" /> Subscribe
          </a>
          <button
            type="button"
            onClick={share}
            aria-label={shareState === 'idle' ? 'Share episode' : undefined}
            aria-live="polite"
            className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition sm:min-h-10 sm:px-3.5 ${
              shareState === 'copied'
                ? 'border-emerald-500/40 text-emerald-300'
                : shareState === 'failed'
                  ? 'border-crimson/50 text-crimson-hover'
                  : 'border-white/15 text-ink hover:border-gold hover:text-gold'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={shareState}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5"
              >
                {shareState === 'copied' ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
                {shareState === 'copied' ? (
                  'Link Copied!'
                ) : shareState === 'failed' ? (
                  'Copy failed'
                ) : (
                  <>
                    <span className="hidden sm:inline">Share</span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close episode"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-white/5 text-ink transition hover:bg-crimson sm:size-10"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="grid gap-0 lg:grid-cols-[1.45fr_1fr]">
          {/* Player + summary */}
          <div className="min-w-0 border-white/10 lg:border-r">
            <div className="relative aspect-video w-full bg-black">
              <iframe
                key={`${e.id}-${start}-${seekCount}`}
                src={embedUrl(e.id, start)}
                title={e.title}
                className="absolute inset-0 size-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                <span className="rounded-full border border-gold/40 px-2.5 py-1 text-gold">{e.category}</span>
                <span className="inline-flex items-center gap-1 text-muted">
                  <Clock className="size-3.5" /> {e.duration}
                </span>
                {e.badge && <span className="text-muted">• {e.badge}</span>}
                <a
                  href={watchUrl(e.id, start)}
                  target="_blank"
                  rel="noreferrer"
                  className="-my-3 ml-auto inline-flex min-h-11 items-center gap-1 normal-case tracking-normal text-ink/80 transition hover:text-gold md:hidden"
                >
                  Watch on YouTube <ExternalLink className="size-3.5 opacity-70" />
                </a>
              </div>
              <h2 id="episode-modal-title" className="mt-4 font-serif text-2xl font-bold leading-tight text-ink sm:text-3xl">
                {e.title}
              </h2>
              <p className="mt-2 text-sm text-gold/90">{e.guest ? `with ${e.guest}` : `${brand.explainerName} with ${brand.host}`}</p>
              <p className="mt-4 text-base leading-relaxed text-muted">{e.summary}</p>
              {spotify.verified && (
                <a
                  href={spotify.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold text-ink transition hover:border-[#1DB954] hover:text-[#1DB954]"
                >
                  <SpotifyIcon className="size-4" /> Listen on Spotify
                </a>
              )}
            </div>
          </div>

          {/* Show notes */}
          <aside className="min-w-0 border-t border-white/10 p-5 sm:p-7 lg:border-t-0">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
              Key Takeaways
            </h3>
            <ul className="mt-4 space-y-3">
              {e.keyTakeaways.map((t, i) => (
                <li key={i} className="flex gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3.5 text-sm leading-relaxed text-ink/90">
                  <span className="font-serif text-lg font-bold leading-none text-crimson">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>

            {e.chapters.length > 0 && (
              <>
              <h3 className="mt-8 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                <ListOrdered className="size-3.5" /> Chapters
              </h3>
              <p className="mt-1 text-xs text-muted">Tap a timestamp to jump the player straight there.</p>
              <ol className="mt-4 space-y-1.5">
                {e.chapters.map((c) => {
                  const active = activeChapter?.seconds === c.seconds
                  return (
                    <li key={c.seconds}>
                      <button
                        type="button"
                        onClick={() => seek(c.seconds)}
                        aria-current={active ? 'true' : undefined}
                        className={`group flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                          active ? 'bg-crimson/15 ring-1 ring-crimson/40' : 'hover:bg-white/5'
                        }`}
                      >
                        <span
                          className={`shrink-0 rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${
                            active ? 'bg-crimson text-white' : 'bg-white/5 text-gold'
                          }`}
                        >
                          {c.time}
                        </span>
                        <span className="min-w-0 flex-1 text-sm text-ink/90">{c.label}</span>
                        <Play className={`size-3.5 shrink-0 transition ${active ? 'fill-crimson text-crimson' : 'text-white/30 group-hover:text-ink'}`} />
                      </button>
                    </li>
                  )
                })}
              </ol>
              </>
            )}
          </aside>
        </div>
      </motion.div>
    </motion.div>
  )
}
