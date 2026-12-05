import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * Phones: a "Partner with Nidhi" pill pinned to the bottom of the screen once the visitor is
 * past the hero, so a sponsor is always one tap from the brief (the navbar button only shows
 * from sm up). Steps aside while the contact section itself is on screen.
 */
export function PartnerDock({ onOpen, hidden }: { onOpen: () => void; hidden: boolean }) {
  const [past, setPast] = useState(false)
  const [atForm, setAtForm] = useState(false)

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const el = document.getElementById('inquiry')
    const io = el ? new IntersectionObserver(([e]) => setAtForm(e.isIntersecting), { rootMargin: '0px 0px -20% 0px' }) : null
    if (el) io?.observe(el)
    return () => {
      window.removeEventListener('scroll', onScroll)
      io?.disconnect()
    }
  }, [])

  return (
    <AnimatePresence>
      {past && !atForm && !hidden && (
        <motion.button
          type="button"
          onClick={onOpen}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="liquid-press fixed bottom-5 left-4 right-[4.75rem] z-40 flex min-h-12 items-center justify-between gap-3 rounded-full bg-crimson pl-5 pr-4 text-left text-white shadow-xl shadow-black/50 sm:hidden print:hidden"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-tight">Partner with Nidhi</span>
            <span className="block text-[11px] leading-tight text-white/75">Sponsorships · reply within 24 hours</span>
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
