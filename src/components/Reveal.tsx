import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function Reveal({
  children,
  delay = 0,
  className,
  y = 18,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  return (
    <motion.div
      className={className}
      // Content is never fully hidden: it starts half-faded and the observer fires
      // 200px *before* entering the viewport, so anchor/programmatic jumps (and
      // fast mobile flicks) always land on fully revealed sections.
      initial={{ opacity: 0.5, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0, margin: '200px 0px 200px 0px' }}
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
