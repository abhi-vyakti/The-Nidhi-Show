import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Mail, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { brand, navLinks, platforms } from '../data/showData'
import { PlatformIcon } from './PlatformIcons'

type Props = {
  onNav: (href: string, tab?: 'podcast' | 'explainer') => void
  onPartner: () => void
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative flex size-2.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-crimson opacity-70" />
        <span className="relative inline-flex size-2.5 rounded-full bg-crimson" />
      </span>
      <span className="font-serif text-[15px] font-bold tracking-[0.18em] text-ink sm:text-base">{brand.wordmark}</span>
    </span>
  )
}

export function Navbar({ onNav, onPartner }: Props) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const go = (href: string, tab?: 'podcast' | 'explainer') => {
    setOpen(false)
    onNav(href, tab)
  }

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-300 ${
        scrolled ? 'border-white/10 bg-[#09090B]/80' : 'border-transparent bg-[#09090B]/60'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-18 sm:px-6" aria-label="Primary">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          aria-label={`${brand.showName} — back to top`}
        >
          <Wordmark />
        </a>

        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={(e) => {
                e.preventDefault()
                go(l.href, l.tab ?? (l.label === 'Episodes' ? 'podcast' : undefined))
              }}
              className="group relative text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              {l.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPartner}
            className="hidden items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_30px_-8px_rgba(200,16,46,0.7)] transition hover:bg-crimson-hover sm:inline-flex"
          >
            Partner With Us
            <ArrowRight className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full border border-white/10 text-ink transition hover:bg-white/5 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 top-16 z-40 bg-black/60 sm:top-18 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="absolute inset-x-0 top-full z-50 border-b border-white/10 bg-obsidian shadow-2xl shadow-black/60 lg:hidden"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
                <ul className="divide-y divide-white/5">
                  {navLinks.map((l, i) => (
                    <motion.li
                      key={l.label}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * i }}
                    >
                      <a
                        href={l.href}
                        onClick={(e) => {
                          e.preventDefault()
                          go(l.href, l.tab ?? (l.label === 'Episodes' ? 'podcast' : undefined))
                        }}
                        className="flex items-center justify-between py-4 font-serif text-2xl text-ink"
                      >
                        {l.label}
                        <ArrowRight className="size-5 text-gold" />
                      </a>
                    </motion.li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    onPartner()
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-crimson py-3.5 text-base font-semibold text-white"
                >
                  Partner With Us <ArrowRight className="size-4" />
                </button>
                <div className="mt-5 flex justify-center gap-3">
                  {platforms.filter((p) => p.verified).map((p) => (
                    <a
                      key={p.key}
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={p.label}
                      className="grid size-10 place-items-center rounded-full border border-white/10 text-muted hover:text-ink"
                    >
                      <PlatformIcon platform={p.key} />
                    </a>
                  ))}
                  <a
                    href={`mailto:${brand.email}`}
                    aria-label={`Email ${brand.email}`}
                    className="grid size-10 place-items-center rounded-full border border-white/10 text-muted hover:text-ink"
                  >
                    <Mail className="size-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}

