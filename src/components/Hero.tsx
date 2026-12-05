import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { activePlatforms, findEpisode, hero, images, platformStats, totalFollowers } from '../data/showData'
import { PlatformIcon } from './PlatformIcons'

// One icon per network: the Facebook page stands in for both Facebook accounts here.
const heroChannels = activePlatforms.filter((p) => p.key !== 'facebook-profile')

type Props = {
  onWatchFeatured: () => void
  onWorkWith: () => void
}

/**
 * Everything above the fold renders at full opacity on first paint — no staggered
 * fade-ins that leave a half-blank screen on mobile. Only the portrait gets a subtle
 * (opacity-1) scale settle.
 */
export function Hero({ onWatchFeatured, onWorkWith }: Props) {
  const featured = findEpisode(hero.featuredEpisodeId)!
  // A beat after the headline lands, "30 seconds." is struck through in crimson: the
  // soundbite era crossed out. As the visitor scrolls on, the portrait drifts up a touch.
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const reduce = useReducedMotion()

  return (
    <section ref={sectionRef} id="top" className="relative overflow-hidden">

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:pb-18 lg:pt-12">
        <div className="min-w-0">
          <h1 className="font-serif text-[2.4rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
            <span className="block">
              {hero.headlineA}{' '}
              <span className="relative inline-block">
                <motion.span
                  initial={reduce ? false : { opacity: 1 }}
                  animate={{ opacity: 0.5 }}
                  transition={{ delay: 1.15, duration: 0.5 }}
                >
                  {hero.headlineStrike}
                </motion.span>
                <motion.span
                  aria-hidden
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.9, duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
                  className="absolute left-0 right-[0.2em] top-[55%] h-[0.08em] origin-left rounded-full bg-crimson"
                />
              </span>
            </span>
            <span className="mt-1 block text-gold">{hero.headlineB}</span>
          </h1>

          <p lang="hi" className="mt-4 font-deva-display text-2xl leading-snug text-gold/90 sm:text-[1.7rem]">
            {hero.hindiTagline}
          </p>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{hero.subheadline}</p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onWatchFeatured}
              className="group inline-flex min-h-12 items-center justify-center gap-3 liquid-gloss liquid-press rounded-full bg-crimson px-7 py-3.5 text-base font-semibold text-white transition hover:bg-crimson-hover"
            >
              <span className="grid size-7 place-items-center rounded-full bg-white/15">
                <Play className="size-3.5 fill-white" />
              </span>
              {hero.primaryCta}
            </button>
            <button
              type="button"
              onClick={onWorkWith}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-3.5 text-base font-semibold text-ink transition hover:border-gold/60 hover:text-gold"
            >
              {hero.secondaryCta}
              <ArrowRight className="size-4" />
            </button>
          </div>

          {/* One quiet line instead of a wall of pills: total reach + one icon per network.
              Per-account numbers live in the brand section; the email lives in nav, footer and contact. */}
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">{totalFollowers}</span> people follow Nidhi on
            </p>
            <ul className="-ml-2 flex items-center" aria-label="Official channels">
              {heroChannels.map((p) => (
                <li key={p.key}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${p.label}${platformStats[p.key] ? `, ${platformStats[p.key]} followers` : ''}`}
                    title={`${p.label}${platformStats[p.key] ? ` · ${platformStats[p.key]}` : ''}`}
                    className="grid size-11 place-items-center rounded-full text-muted transition hover:text-ink"
                  >
                    <PlatformIcon platform={p.key} className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Portrait */}
        <motion.div
          initial={{ scale: 0.985 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={reduce ? undefined : { y: portraitY }}
          className="relative mx-auto w-full max-w-[440px] lg:max-w-[470px]"
        >
          <div className="relative rounded-[1.5rem] border border-white/10 shadow-2xl shadow-black/60">
            <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-charcoal">
              <picture>
                <source srcSet={images.portraitWebp} type="image/webp" />
                <img
                  src={images.portrait}
                  alt="Nidhi Vasandani, host of The Nidhi Show"
                  width={896}
                  height={1200}
                  className="aspect-[3/4] w-full object-cover object-top"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/10 to-transparent" />

              <span className="liquid-glass absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[11px] font-semibold text-ink [--lg-dim:40%]">
                {hero.portraitPill}
              </span>

              <button
                type="button"
                onClick={onWatchFeatured}
                className="liquid-glass liquid-refract group absolute inset-x-3 bottom-3 flex items-center gap-3.5 rounded-[26px] p-3 text-left [--lg-dim:42%] sm:inset-x-4 sm:bottom-4"
                aria-label={`Play featured episode: ${featured.title}`}
              >
                <span className="liquid-gloss grid size-11 shrink-0 place-items-center rounded-full bg-crimson transition group-hover:bg-crimson-hover sm:size-12">
                  <Play className="ml-0.5 size-4 fill-white text-white" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-gold">{hero.featuredLabel}</span>
                  <span className="mt-1 line-clamp-2 block text-sm font-semibold leading-snug text-ink">{featured.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">with {featured.guest}</span>
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
