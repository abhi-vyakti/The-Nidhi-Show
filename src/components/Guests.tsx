import { ArrowRight, Play } from 'lucide-react'
import { Fragment } from 'react'
import { featuredGuests, guestsPage } from '../data/showData'
import { Reveal, SectionEyebrow } from './Reveal'

/** For guests and the publicists who pitch them: what the show is like, who has sat in the chair, how to pitch. */
export function Guests({ onPitch, onWatch }: { onPitch: () => void; onWatch: () => void }) {
  return (
    <section id="guests" aria-labelledby="guests-title" className="relative scroll-mt-20 border-t border-white/10 py-14 sm:scroll-mt-24 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal className="min-w-0">
          <SectionEyebrow>For guests</SectionEyebrow>
          <h2 id="guests-title" className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
            {guestsPage.title}
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">{guestsPage.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onPitch}
              className="inline-flex min-h-12 items-center justify-center gap-2 liquid-gloss liquid-press rounded-full bg-crimson px-7 py-3.5 text-base font-semibold text-white transition hover:bg-crimson-hover"
            >
              Pitch a guest
              <ArrowRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={onWatch}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-3.5 text-base font-semibold text-ink transition hover:border-gold/60 hover:text-gold"
            >
              <Play className="size-4" />
              Watch a full episode first
            </button>
          </div>
        </Reveal>

        <div className="min-w-0">
          <Reveal>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold/90">What to expect</h3>
            <dl className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {guestsPage.expect.map((e) => (
                <div key={e.title} className="border-t border-white/15 pt-4">
                  <dt className="font-serif text-lg font-bold text-ink">{e.title}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted">{e.body}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.1}>
            <h3 className="mt-10 text-xs font-semibold uppercase tracking-[0.14em] text-gold/90">Recent guests</h3>
            <p className="mt-3 text-base leading-loose text-ink/85">
              {featuredGuests.map((g, i) => (
                <Fragment key={g}>
                  <span className="whitespace-nowrap">{g}</span>
                  {i < featuredGuests.length - 1 && <span className="text-white/25"> / </span>}{' '}
                </Fragment>
              ))}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
