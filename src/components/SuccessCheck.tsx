import { motion } from 'framer-motion'

export function SuccessCheck({ size = 72 }: { size?: number }) {
  return (
    <motion.svg width={size} height={size} viewBox="0 0 72 72" initial="hidden" animate="visible" aria-hidden>
      <motion.circle
        cx="36"
        cy="36"
        r="32"
        fill="rgba(16,185,129,0.12)"
        stroke="#10b981"
        strokeWidth="3"
        variants={{ hidden: { pathLength: 0, opacity: 0 }, visible: { pathLength: 1, opacity: 1 } }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
      <motion.path
        d="M22 37.5 L32 47 L51 27"
        fill="none"
        stroke="#34d399"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1 } }}
        transition={{ duration: 0.45, delay: 0.45, ease: 'easeOut' }}
      />
    </motion.svg>
  )
}
