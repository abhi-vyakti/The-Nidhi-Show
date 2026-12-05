import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { youtubeSubscribeUrl } from '../data/showData'
import { YouTubeIcon } from './PlatformIcons'

/**
 * On a computer, YouTube honours `?sub_confirmation=1` and shows its own
 * "Confirm channel subscription" box: one click and the visitor is subscribed.
 * On phones the link is handed to the YouTube app, which ignores that box and simply
 * opens the channel. No website can subscribe someone inside the app, so on phones
 * we say so up front and then open the channel from a real tap.
 */
const isPhone = () =>
  typeof navigator !== 'undefined' &&
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) &&
  window.matchMedia('(pointer: coarse)').matches

export function SubscribeLink({ className, children }: { className: string; children: ReactNode }) {
  const [sheet, setSheet] = useState(false)

  useEffect(() => {
    if (!sheet) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setSheet(false)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [sheet])

  return (
    <>
      <a
        href={youtubeSubscribeUrl}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => {
          if (!isPhone()) return
          e.preventDefault()
          setSheet(true)
        }}
        className={className}
      >
        {children}
      </a>
      {createPortal(
        <AnimatePresence>
          {sheet && (
            <motion.div
              className="fixed inset-0 z-[200] flex items-end justify-center print:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="absolute inset-0 bg-black/60" onClick={() => setSheet(false)} aria-hidden />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="subscribe-sheet-title"
                className="liquid-glass relative m-3 w-full max-w-md rounded-[28px] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] [--lg-dim:85%]"
                initial={{ y: 40 }}
                animate={{ y: 0 }}
                exit={{ y: 40 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-crimson text-white">
                    <YouTubeIcon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p id="subscribe-sheet-title" className="font-serif text-lg font-bold text-ink">
                      One more tap in YouTube
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink/80">
                      This opens Nidhi’s channel in the YouTube app. Tap the red <span className="font-semibold text-ink">Subscribe</span> button under her name.
                    </p>
                  </div>
                </div>
                <a
                  href={youtubeSubscribeUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setSheet(false)}
                  className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-crimson text-base font-semibold text-white"
                  autoFocus
                >
                  <YouTubeIcon className="size-4" /> Open YouTube
                </a>
                <button
                  type="button"
                  onClick={() => setSheet(false)}
                  className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full text-sm font-semibold text-muted hover:text-ink"
                >
                  Not now
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
