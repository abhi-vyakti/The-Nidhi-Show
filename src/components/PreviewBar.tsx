import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { brand } from '../data/showData'

export function PreviewBar() {
  const [open, setOpen] = useState(true)
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="preview-bar"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative z-[60] overflow-hidden border-b border-gold/40 bg-gradient-to-r from-[#1a1508] via-obsidian to-[#1a1508]"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6">
            <Sparkles className="size-3.5 shrink-0 text-gold" aria-hidden />
            <p className="min-w-0 flex-1 text-[11px] font-medium leading-snug tracking-wide text-gold/90 sm:text-xs">
              {brand.previewBar}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-7 shrink-0 place-items-center rounded-full text-gold/80 transition hover:bg-gold/10 hover:text-gold"
              aria-label="Dismiss preview notice"
            >
              <X className="size-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
