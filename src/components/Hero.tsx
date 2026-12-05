import { motion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { findEpisode, hero, images, platforms, thumbUrl } from '../data/showData'
import { PlatformIcon } from './PlatformIcons'

type Props = {
  onWatchFeatured: () => void
  onPitch: () => void
}

const ease = [0.22, 1, 0.36, 1] as const

export function Hero({ onWatchFeatured, onPitch }: Props) {
  const featured = findEpisode(hero.featuredEpisodeId)!

  return (
    <section id="top" className="grain relative overflow-hidden">
      {/* ambient glows */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-10 size-[520px] rounded-full bg-crimson/20 blur-[140px]" />
        <div className="absolute right-[-10%] top-1/3 size-[480px] rounded-full bg-gold/10 blur-[140px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-obsidian" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:120px_100%]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-24 lg:pt-20">
        {/* Copy */}
        <div className="min-w-0">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted sm:text-xs"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-crimson opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-crimson" />
            </span>
            {hero.eyebrow}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease }}
            className="mt-6 font-serif text-[2.6rem] font-bold leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-[4.6rem]"
          >
            {hero.headlineA}
            <span className="mt-2 block font-semibold italic text-transparent bg-clip-text bg-gradient-to-r from-gold via-[#f1d88a] to-gold">
              {hero.headlineB}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            lang="hi"
            className="mt-5 font-deva text-lg text-gold/80 sm:text-xl"
          >
            {hero.hindiTagline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease }}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            {hero.subheadline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <button
              type="button"
              onClick={onWatchFeatured}
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-crimson px-7 py-4 text-base font-semibold text-white shadow-[0_12px_40px_-10px_rgba(200,16,46,0.8)] transition hover:bg-crimson-hover"
            >
              <span className="grid size-7 place-items-center rounded-full bg-white/15">
                <Play className="size-3.5 fill-white" />
              </span>
              {hero.primaryCta}
            </button>
            <button
              type="button"
              onClick={onPitch}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-4 text-base font-semibold text-ink transition hover:border-gold/60 hover:text-gold"
            >
              {hero.secondaryCta}
              <ArrowRight className="size-4" />
            </button>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="mt-8 flex flex-wrap gap-2"
            aria-label="Listen and follow"
          >
            {platforms.map((p) => (
              <li key={p.key}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-muted transition hover:border-white/25 hover:text-ink"
                >
                  <PlatformIcon platform={p.key} className="size-3.5" />
                  {p.label}
                </a>
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease }}
          className="relative mx-auto w-full max-w-[440px] lg:max-w-none"
        >
          <div aria-hidden className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-crimson/40 via-transparent to-gold/30 blur-3xl" />
          <div className="relative rounded-[2rem] bg-gradient-to-br from-crimson via-crimson/30 to-gold p-[1.5px] shadow-2xl shadow-black/60">
            <div className="relative overflow-hidden rounded-[calc(2rem-1.5px)] bg-charcoal">
              <img
                src={images.portrait}
                alt="Nidhi Vasandani, host of The Nidhi Show"
                width={896}
                height={1200}
                className="aspect-[3/4] w-full object-cover object-top"
                fetchPriority="high"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/10 to-transparent" />

              <span className="glass absolute right-4 top-4 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-ink sm:text-[11px]">
                <span className="mr-1.5 inline-block size-1.5 -translate-y-px rounded-full bg-crimson align-middle" />
                {hero.portraitPill}
              </span>

              <button
                type="button"
                onClick={onWatchFeatured}
                className="glass group absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl border border-white/15 p-2.5 text-left transition hover:border-gold/50 sm:inset-x-4 sm:bottom-4 sm:p-3"
                aria-label={`Play most watched episode: ${featured.title}`}
              >
                <span className="relative shrink-0 overflow-hidden rounded-xl">
                  <img src={thumbUrl(featured.id)} alt="" className="h-14 w-24 object-cover sm:h-16 sm:w-28" loading="lazy" />
                  <span className="absolute inset-0 grid place-items-center bg-black/30">
                    <span className="grid size-7 place-items-center rounded-full bg-crimson transition group-hover:scale-110">
                      <Play className="size-3 fill-white text-white" />
                    </span>
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold tracking-[0.18em] text-gold">{hero.featuredLabel}</span>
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
