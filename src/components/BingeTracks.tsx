import { motion } from 'framer-motion'
import { ArrowRight, Clapperboard, HeartPulse, Scale, Sparkles } from 'lucide-react'
import { bingeTracks, episodes, type TrackId } from '../data/showData'
import { Reveal, SectionEyebrow } from './Reveal'

const icons: Record<TrackId, typeof Sparkles> = {
  'faith-spirit': Sparkles,
  'untold-stories': Clapperboard,
  'truth-power': Scale,
  'mind-money': HeartPulse,
}

export function BingeTracks({ activeTrack, onSelect }: { activeTrack: TrackId | null; onSelect: (t: TrackId) => void }) {
  return (
    <section id="start-here" className="relative mx-auto max-w-7xl scroll-mt-20 px-4 pt-14 sm:px-6 sm:pt-20">
      <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionEyebrow>Start Here</SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Curated binge tracks<span className="text-crimson">.</span>
          </h2>
        </div>
        <p className="max-w-md text-base text-muted">
          New to the show? Pick a track — we’ll line up the essential podcasts and 5-minute briefings in one place.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {bingeTracks.map((t, i) => {
          const Icon = icons[t.id]
          const items = episodes.filter((e) => e.track === t.id)
          const pods = items.filter((e) => e.type === 'podcast').length
          const exp = items.length - pods
          const active = activeTrack === t.id
          return (
            <Reveal key={t.id} delay={i * 0.07}>
              <motion.button
                type="button"
                onClick={() => onSelect(t.id)}
                whileHover={{ y: -4 }}
                aria-pressed={active}
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border p-6 text-left transition-colors ${
                  active ? 'border-crimson/70 bg-crimson/10' : 'border-white/10 bg-charcoal hover:border-gold/40'
                }`}
              >
                <span
                  aria-hidden
                  className="absolute -right-10 -top-10 size-32 rounded-full bg-crimson/0 blur-2xl transition group-hover:bg-crimson/25"
                />
                <span className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-gold">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-serif text-sm italic text-white/30">0{i + 1}</span>
                </span>
                <span className="mt-6 font-serif text-2xl font-bold text-ink">{t.title}</span>
                <span lang="hi" className="mt-1 font-deva text-sm text-gold/70">
                  {t.hindi}
                </span>
                <span className="mt-3 flex-1 text-sm leading-relaxed text-muted">{t.description}</span>
                <span className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-muted">
                  <span>
                    {pods} podcast{pods === 1 ? '' : 's'} · {exp} briefing{exp === 1 ? '' : 's'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ink transition group-hover:text-gold">
                    {active ? 'Playing' : 'Start'} <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </span>
              </motion.button>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
