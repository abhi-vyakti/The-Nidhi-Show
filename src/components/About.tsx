import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowRight, Megaphone, Mic } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { about, story, workWith } from '../data/showData'
import { scrollToId } from '../lib/scroll'
import { Reveal, SectionEyebrow } from './Reveal'

const chapters = story.chapters
const N = chapters.length

/** Airtime the way a person says it: 30 sec, 12 min, 60 min. */
const airtime = (s: number) => {
  const t = Math.round(s)
  return t < 60 ? `${t} sec` : `${Math.floor(t / 60)} min`
}
/** Site serif with lining, fixed-width figures, so the counter doesn't wobble. */
const figure = 'font-serif font-bold leading-none [font-variant-numeric:lining-nums_tabular-nums]'
/** Share of the hour bar a 30-second soundbite takes up (under 1%). */
const SOUNDBITE_SHARE = story.startSeconds / story.endSeconds

/**
 * About Nidhi, then her story as four clips on an edit timeline, then a fork for brands and
 * guests. Nothing pins or hijacks the scroll: the clip bars fill as the timeline passes
 * through the viewport. Above it, two bars compare a 30-second TV soundbite with her
 * an hour on the show; the hour bar grows and its airtime counts up to 60 min.
 */
export function About() {
  return (
    <section id="about" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="min-w-0">
            <SectionEyebrow>About Nidhi</SectionEyebrow>
            <blockquote className="mt-6 border-l-2 border-crimson pl-5">
              <p className="font-serif text-4xl font-bold leading-[1.1] text-ink sm:text-5xl">{about.pullQuote}</p>
              <p lang="hi" className="mt-3 font-deva-display text-xl leading-snug text-gold/85 sm:text-2xl">
                {about.pullQuoteHindi}
              </p>
              <cite className="mt-3 block text-sm not-italic text-muted">From Nidhi’s Instagram and Facebook bio</cite>
            </blockquote>
          </Reveal>

          <div className="min-w-0">
            <Reveal>
              <h2 className="font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
                Twenty years of reading the news. Now she gets to ask the follow-up.
              </h2>
            </Reveal>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
              {about.bio.map((p, i) => (
                <Reveal key={i} delay={0.05 * i}>
                  <p>{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <StoryTimeline />
        <WorkWith />
      </div>
    </section>
  )
}

function StoryTimeline() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const inView = useInView(ref, { once: true, margin: '0px 0px -30% 0px' })
  const seconds = useMotionValue(story.startSeconds)
  const tc = useTransform(seconds, airtime)
  const episodeBar = useTransform(seconds, [story.startSeconds, story.endSeconds], [SOUNDBITE_SHARE, 1])
  // Clip bars fill while the timeline travels from the lower part of the screen to the middle.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.55'] })

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      seconds.set(story.endSeconds)
      return
    }
    const controls = animate(seconds, story.endSeconds, { duration: 2.6, ease: [0.3, 0, 0.2, 1] })
    return () => controls.stop()
  }, [inView, reduce, seconds])

  return (
    <div ref={ref} id="story" className="mt-14 scroll-mt-24 sm:mt-20">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold/90">The story so far</h3>
        {/* Airtime, to scale: what TV gives a guest vs. an hour on the show. */}
        <dl className="grid w-full max-w-md grid-cols-[auto_minmax(0,1fr)_4.25rem] items-center gap-x-3 gap-y-3 text-xs sm:text-sm">
          <dt className="text-muted">A TV news soundbite</dt>
          <dd aria-hidden className="h-1.5 rounded-full bg-white/10">
            <span className="block h-full w-[3px] rounded-full bg-crimson" />
          </dd>
          <dd className={`text-right text-base text-muted sm:text-lg ${figure}`}>30 sec</dd>

          <dt className="text-ink">An hour on The Nidhi Show</dt>
          <dd aria-hidden className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.span className="block h-full origin-left rounded-full bg-gold" style={{ scaleX: episodeBar }} />
          </dd>
          <dd className={`text-right text-base text-gold sm:text-lg ${figure}`}>
            <motion.span>{tc}</motion.span>
          </dd>
        </dl>
      </div>

      <ol className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {chapters.map((c, i) => (
          <Clip key={c.label} index={i} chapter={c} progress={scrollYProgress} reduce={!!reduce} />
        ))}
      </ol>
    </div>
  )
}

function Clip({
  index,
  chapter: c,
  progress,
  reduce,
}: {
  index: number
  chapter: (typeof chapters)[number]
  progress: MotionValue<number>
  reduce: boolean
}) {
  const fill = useTransform(progress, [index / N, (index + 1) / N], [0, 1])
  return (
    <motion.li
      initial={reduce ? false : { opacity: 1, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-w-0 flex-col bg-obsidian p-5 sm:p-6"
    >
      {/* The clip on the edit track */}
      <span aria-hidden className="relative block h-1.5 overflow-hidden rounded-sm bg-white/10">
        <motion.span className="absolute inset-0 origin-left bg-gold" style={{ scaleX: reduce ? 1 : fill }} />
      </span>
      <p className="mt-3 text-xs text-muted">{c.label}</p>

      <p className="mt-5 font-serif text-5xl font-bold leading-none text-ink tabular-nums">{c.stat}</p>
      <p className="mt-1.5 text-sm text-muted">{c.statLabel}</p>

      <h4 className="mt-6 font-serif text-xl font-bold leading-snug text-ink">{c.title}</h4>
      <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
    </motion.li>
  )
}

/** End of the story: send brands to the proof, guests to the guest brief. */
function WorkWith() {
  const icons = { brands: Megaphone, guests: Mic }
  const target = { brands: 'brand-fit', guests: 'guests' }
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {workWith.map((w, i) => {
        const Icon = icons[w.key]
        return (
          <Reveal key={w.key} delay={0.08 * i} className="h-full">
            <a
              href={`#${target[w.key]}`}
              onClick={(e) => {
                e.preventDefault()
                scrollToId(target[w.key])
              }}
              className="group flex h-full flex-col rounded-2xl border border-white/10 bg-charcoal/60 p-6 transition hover:border-gold/50 sm:p-7"
            >
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold/90">
                <Icon className="size-4" /> {w.label}
              </span>
              <span className="mt-3 block font-serif text-2xl font-bold text-ink sm:text-3xl">{w.title}</span>
              <span className="mt-2 block max-w-lg text-sm leading-relaxed text-muted sm:text-base">{w.body}</span>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink transition group-hover:text-gold">
                {w.cta}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </span>
            </a>
          </Reveal>
        )
      })}
    </div>
  )
}
