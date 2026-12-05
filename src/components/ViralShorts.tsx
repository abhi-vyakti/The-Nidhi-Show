import { ArrowUpRight, Play } from 'lucide-react'
import { useState } from 'react'
import { viralShorts, viralShortsSummary, ytThumb } from '../data/showData'

/** 9:16 Short cover: the original vertical frame, falling back to the 4:3 frame cropped to fill. */
function ShortCover({ id }: { id: string }) {
  const [fallback, setFallback] = useState(false)
  const fail = () => setFallback(true)
  return (
    <img
      src={fallback ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ytThumb(id, 'oardefault')}
      alt=""
      loading="lazy"
      decoding="async"
      onError={fallback ? undefined : fail}
      onLoad={(e) => !fallback && e.currentTarget.naturalWidth <= 120 && fail()}
      className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
    />
  )
}

/** Proof of reach for brands: the most-viewed Shorts, each linking to the public video. */
export function ViralShorts() {
  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-charcoal/60 p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Reach on Shorts</p>
          <h3 className="mt-1.5 font-serif text-2xl font-bold text-ink">
            {viralShortsSummary.over1M} Shorts past a million views
          </h3>
        </div>
        <p className="text-xs text-muted sm:text-sm">Tap any Short to check its view count on YouTube.</p>
      </div>
      <ul className="-mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-8 lg:overflow-visible lg:px-0 lg:pb-0">
        {viralShorts.map((s) => (
          <li key={s.id} className="w-32 shrink-0 snap-start sm:w-36 lg:w-auto">
            <a
              href={`https://www.youtube.com/shorts/${s.id}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`${s.title}: ${s.views} views on YouTube`}
              className="group block"
            >
              <span className="relative block aspect-[9/16] overflow-hidden rounded-xl border border-white/10 bg-obsidian">
                <ShortCover id={s.id} />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Play className="size-2.5 fill-white" /> Short
                </span>
                <span className="absolute inset-x-2 bottom-2">
                  <span className="block font-serif text-xl font-bold text-white">{s.views}</span>
                  <span className="block text-[10px] uppercase tracking-wider text-white/70">views</span>
                </span>
              </span>
              <span className="mt-2 line-clamp-2 text-xs leading-snug text-muted transition group-hover:text-ink">
                {s.title}
                <ArrowUpRight className="ml-0.5 inline size-3 align-[-2px] text-gold/80" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
