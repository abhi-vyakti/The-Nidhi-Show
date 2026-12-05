import { motion } from 'framer-motion'
import { ArrowRight, Mail, Play } from 'lucide-react'
import { activePlatforms, brand, findEpisode, hero, images, platformStats } from '../data/showData'
import { PlatformIcon } from './PlatformIcons'

type Props = {
  onWatchFeatured: () => void
  onSponsor: () => void
}

const pill =
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-xs font-medium text-muted transition hover:border-white/25 hover:text-ink'

/**
 * Everything above the fold renders at full opacity on first paint — no staggered
 * fade-ins that leave a half-blank screen on mobile. Only the portrait gets a subtle
 * (opacity-1) scale settle.
 */
export function Hero({ onWatchFeatured, onSponsor }: Props) {
  const featured = findEpisode(hero.featuredEpisodeId)!

  return (
    <section id="top" className="relative overflow-hidden">

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:pb-18 lg:pt-12">
        <div className="min-w-0">
          <h1 className="font-serif text-[2.4rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
            <span className="block">{hero.headlineA}</span>
            <span className="mt-1 block text-gold">{hero.headlineB}</span>
          </h1>

          <p lang="hi" className="mt-4 font-deva text-lg text-gold/80 sm:text-xl">
            {hero.hindiTagline}
          </p>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{hero.subheadline}</p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onWatchFeatured}
              className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-crimson px-7 py-3.5 text-base font-semibold text-white transition hover:bg-crimson-hover"
            >
              <span className="grid size-7 place-items-center rounded-full bg-white/15">
                <Play className="size-3.5 fill-white" />
              </span>
              {hero.primaryCta}
            </button>
            <button
              type="button"
              onClick={onSponsor}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-3.5 text-base font-semibold text-ink transition hover:border-gold/60 hover:text-gold"
            >
              {hero.secondaryCta}
              <ArrowRight className="size-4" />
            </button>
          </div>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Official channels">
            {activePlatforms.map((p) => (
              <li key={p.key}>
                <a href={p.url} target="_blank" rel="noreferrer" className={pill}>
                  <PlatformIcon platform={p.key} className="size-3.5" />
                  {p.label}
                  {platformStats[p.key] && <span className="font-semibold text-ink/80">· {platformStats[p.key]}</span>}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${brand.email}`} className={pill}>
                <Mail className="size-3.5" />
                {brand.email}
              </a>
            </li>
          </ul>
        </div>

        {/* Portrait */}
        <motion.div
          initial={{ scale: 0.985 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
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

              <span className="absolute left-3.5 top-3.5 rounded-md bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-ink backdrop-blur-sm">
                {hero.portraitPill}
              </span>

              <button
                type="button"
                onClick={onWatchFeatured}
                className="glass group absolute inset-x-3 bottom-3 flex items-center gap-3.5 rounded-2xl border border-white/15 p-3 text-left transition hover:border-gold/50 sm:inset-x-4 sm:bottom-4"
                aria-label={`Play most watched episode: ${featured.title}`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-crimson transition group-hover:bg-crimson-hover sm:size-12">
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
