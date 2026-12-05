import { Quote } from 'lucide-react'
import { about, images, networkBadges } from '../data/showData'
import { Reveal, SectionEyebrow } from './Reveal'

export function About() {
  return (
    <section id="about" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-14 sm:scroll-mt-24 sm:py-20">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-20 size-[460px] rounded-full bg-crimson/10 blur-[130px]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* Left: quote + studio */}
        <div className="flex min-w-0 flex-col gap-8">
          <Reveal>
            <SectionEyebrow>About Nidhi Vasandani</SectionEyebrow>
            <blockquote className="relative mt-12">
              <Quote className="absolute -left-2 -top-9 size-12 text-crimson/30" aria-hidden />
              <p className="relative font-serif text-4xl font-bold italic leading-[1.1] text-ink sm:text-5xl">“{about.pullQuote}”</p>
              <p lang="hi" className="mt-4 font-deva text-lg text-gold/80">
                {about.pullQuoteHindi}
              </p>
              <cite className="mt-4 block text-sm not-italic text-muted">— Nidhi Vasandani, Founder &amp; Managing Director</cite>
            </blockquote>
          </Reveal>

          <Reveal delay={0.1}>
            <figure className="overflow-hidden rounded-3xl border border-white/10 bg-charcoal">
              {/* Gradient overlay is scoped to this relative image wrapper only, so the caption below stays bright. */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <picture>
                  <source srcSet={images.studioWebp} type="image/webp" />
                  <img
                    src={images.studio}
                    alt="Broadcast microphone on a boom arm in a dark studio"
                    width={1000}
                    height={750}
                    loading="eager"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </picture>
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ink backdrop-blur">
                  <span className="size-1.5 rounded-full bg-crimson" /> On Air
                </span>
              </div>
              <figcaption className="px-6 pb-6 pt-2">
                <p className="font-serif text-xl font-semibold text-ink">{about.studioCaption}</p>
                <p className="mt-1 text-sm text-muted">{about.studioSub}</p>
              </figcaption>
            </figure>
          </Reveal>
        </div>

        {/* Right: bio */}
        <div className="min-w-0">
          <Reveal>
            <h2 className="font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Twenty years on the news desk.{' '}
              <span className="italic text-gold">Now, the conversations she always wanted to have.</span>
            </h2>
          </Reveal>
          <div className="mt-8 space-y-5 text-base leading-relaxed text-muted sm:text-lg">
            {about.bio.map((p, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <p className={i === 0 ? 'first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.85] first-letter:text-crimson' : ''}>
                  {p}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <p className="mt-10 text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">Newsrooms</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {networkBadges.map((n) => (
                <li key={n} className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-ink/80">
                  {n}
                </li>
              ))}
            </ul>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {about.pillars.map((p, i) => (
              <Reveal key={p.title} delay={0.08 * i}>
                <div className="h-full rounded-2xl border border-white/10 bg-charcoal p-5">
                  <span className="font-serif text-sm italic text-crimson">0{i + 1}</span>
                  <h3 className="mt-2 font-serif text-lg font-bold text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
