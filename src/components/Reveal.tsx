import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function Reveal({
  children,
  delay = 0,
  className,
  y = 12,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  return (
    <motion.div
      className={className}
      // Content is always fully opaque — only a subtle slide-up plays, and the observer
      // fires 250px before the element enters the viewport, so anchor jumps never land
      // on hidden or half-faded sections.
      initial={{ opacity: 1, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0, margin: '250px 0px 250px 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function SectionEyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold ${className}`}>
      <span className="h-px w-6 bg-gold/70" />
      {children}
    </p>
  )
}
