import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, useState } from 'react'
import { story } from '../data/showData'

const chapters = story.chapters
const N = chapters.length
/** Scroll distance per chapter, in viewport heights. */
const STEP_VH = 75
/** The timecode reaches 1:16:19 a little before the last chapter, then holds. */
const TC_END = 0.78

const pad = (n: number) => String(n).padStart(2, '0')
const timecode = (s: number) => {
  const t = Math.round(s)
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`
}

/**
 * "From 30 seconds to an hour", told as an edit timeline. The section pins while the
 * visitor scrolls; a running timecode climbs from 00:00:30 (a TV soundbite) to 01:16:19
 * (the most-watched episode), chapters swap, and a playhead moves along a scrubber.
 * Transform/opacity only, no layout animation. Reduced motion → a plain stacked list.
 */
export function Story() {
  const reduce = useReducedMotion()
  return reduce ? <StoryStatic /> : <StoryScroll />
}

function StoryScroll() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(N - 1, Math.max(0, Math.floor(p * N * 0.999)))
    setActive((prev) => (prev === i ? prev : i))
  })

  const seconds = useTransform(scrollYProgress, [0, TC_END], [story.startSeconds, story.endSeconds], { clamp: true })
  const tc = useTransform(seconds, timecode)
  const playhead = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  const jumpTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + span * ((i + 0.5) / N), behavior: 'smooth' })
  }

  const c = chapters[active]

  return (
    <section
      ref={ref}
      id="story"
      aria-label="Nidhi’s story"
      className="relative border-t border-white/10"
      style={{ height: `calc(100svh + ${(N - 1) * STEP_VH}svh)` }}
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        {/* Giant running timecode behind the copy */}
        <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          <motion.span className="select-none font-mono text-[19vw] font-bold leading-none tracking-tighter text-white/[0.035] tabular-nums lg:text-[15vw]">
            {tc}
          </motion.span>
        </div>

        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-20 sm:px-6">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold/90">
            <span>The story</span>
            <span className="text-white/25">/</span>
            <span className="font-mono tabular-nums text-muted">
              {pad(active + 1)} of {pad(N)}
            </span>
          </p>

          <div className="mt-6 grid items-end gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0"
              >
                <p className="text-sm font-medium text-gold">{c.kicker}</p>
                <h2 className="mt-3 max-w-3xl font-serif text-[2.1rem] font-bold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">{c.title}</h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{c.body}</p>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="border-l-2 border-crimson pl-5 lg:justify-self-end"
              >
                <p className="font-serif text-6xl font-bold leading-none text-ink tabular-nums sm:text-7xl lg:text-8xl">{c.stat}</p>
                <p className="mt-2 text-sm text-muted">{c.statLabel}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <Scrubber active={active} playhead={playhead} tc={tc} onJump={jumpTo} />
      </div>
    </section>
  )
}

/** Edit-timeline scrubber: one clip per chapter, a playhead, and the live timecode. */
function Scrubber({
  active,
  playhead,
  tc,
  onJump,
}: {
  active: number
  playhead: MotionValue<string>
  tc: MotionValue<string>
  onJump: (i: number) => void
}) {
  return (
    <div className="relative mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 sm:pb-24 2xl:pb-10">
      <div className="mb-2 flex items-center justify-between text-[11px] text-muted">
        <span className="inline-flex items-center gap-2 font-mono tabular-nums">
          <span className="text-white/40">TC</span>
          <motion.span className="text-ink">{tc}</motion.span>
        </span>
        <span className="hidden sm:inline">Scroll to play</span>
      </div>
      <div className="relative">
        <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
          {chapters.map((ch, i) => (
            <li key={ch.label} className="min-w-0">
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-current={i === active ? 'step' : undefined}
                className="group block min-h-11 w-full text-left"
              >
                <span
                  className={`block h-2 rounded-sm transition-colors ${
                    i < active ? 'bg-gold/45' : i === active ? 'bg-gold' : 'bg-white/10 group-hover:bg-white/20'
                  }`}
                />
                <span className={`mt-2 block truncate text-[11px] sm:text-xs ${i === active ? 'text-ink' : 'text-muted group-hover:text-ink'}`}>
                  {ch.label}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {/* Playhead */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -top-1.5 h-5 w-0.5 -translate-x-1/2 rounded-full bg-crimson"
          style={{ left: playhead }}
        />
      </div>
    </div>
  )
}

function StoryStatic() {
  return (
    <section id="story" aria-label="Nidhi’s story" className="border-t border-white/10 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold/90">The story</p>
        <ol className="mt-8 grid gap-10 md:grid-cols-2">
          {chapters.map((c) => (
            <li key={c.label} className="border-t border-white/10 pt-6">
              <p className="text-sm font-medium text-gold">{c.kicker}</p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-ink">{c.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-muted">{c.body}</p>
              <p className="mt-4 font-serif text-4xl font-bold text-ink">
                {c.stat} <span className="font-sans text-sm font-normal text-muted">{c.statLabel}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
