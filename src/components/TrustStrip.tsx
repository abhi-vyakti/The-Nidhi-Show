import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { featuredGuests, metrics, networks } from '../data/showData'
import { Marquee } from './Marquee'

export function TrustStrip() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0, margin: '250px 0px 250px 0px' })

  return (
    <section aria-label="Broadcast credentials" className="relative border-y border-white/10 bg-charcoal/40">
      {/* Networks */}
      <div className="flex flex-col gap-3 border-b border-white/10 py-5 md:flex-row md:items-center md:gap-0">
        <p className="shrink-0 px-4 text-center text-xs font-semibold uppercase tracking-[0.14em] text-gold sm:px-6 md:border-r md:border-white/10 md:pr-6 md:text-left lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          Anchored at
        </p>
        <Marquee duration={38} className="min-w-0 flex-1">
          {networks.map((n) => (
            <span key={n} className="flex items-center">
              <span className="px-6 font-serif text-base font-semibold tracking-[0.16em] text-white/45 grayscale transition hover:text-white/80 sm:px-8 sm:text-lg">
                {n}
              </span>
              <span aria-hidden className="text-white/20">/</span>
            </span>
          ))}
        </Marquee>
      </div>

      {/* Metrics */}
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6">
        <dl className="grid grid-cols-2 md:grid-cols-4">
          {metrics.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 1, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className={`flex flex-col gap-1.5 px-2 py-8 text-center sm:py-10 ${
                i % 2 === 1 ? 'border-l border-white/10' : ''
              } ${i >= 2 ? 'border-t border-white/10 md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''}`}
            >
              <dt className="order-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted sm:text-xs">{m.label}</dt>
              <dd className="order-1 font-serif text-4xl font-bold text-ink sm:text-5xl">
                <MetricValue value={m.value} />
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>

      {/* Guest archetypes */}
      <div className="flex flex-col gap-3 border-t border-white/10 py-5 md:flex-row md:items-center md:gap-0">
        <p className="shrink-0 px-4 text-center text-xs font-semibold uppercase tracking-[0.14em] text-gold sm:px-6 md:border-r md:border-white/10 md:pr-6 md:text-left lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          Recent guests
        </p>
        <Marquee duration={70} reverse className="min-w-0 flex-1">
          {featuredGuests.map((g) => (
            <span key={g} className="flex items-center">
              <span className="whitespace-nowrap px-5 text-sm text-ink/70 sm:text-base">{g}</span>
              <span aria-hidden className="text-white/20">/</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  )
}

function MetricValue({ value }: { value: string }) {
  const [, main = value, unit = ''] = value.match(/^([^+]+)\+\s*(.*)$/) ?? []
  return (
    <>
      {main}
      <span className="text-crimson">+</span>
      {unit && <span className="ml-1.5 text-2xl font-semibold text-muted sm:text-3xl">{unit}</span>}
    </>
  )
}
