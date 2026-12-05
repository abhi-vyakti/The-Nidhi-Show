import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useState } from 'react'
import { brand } from '../data/showData'

export function PreviewBar() {
  const [open, setOpen] = useState(true)
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="preview-bar"
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-[60] overflow-hidden border-b border-white/10 bg-obsidian/90 print:hidden"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-1.5 sm:px-6">
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold/70" />
            <p className="min-w-0 flex-1 text-[11px] leading-snug tracking-wide text-muted sm:truncate">{brand.previewBar}</p>
            {/* 44×44 hit area without making the bar taller (negative margins). */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="-my-3 -mr-3 grid size-11 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white/5 hover:text-ink"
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
