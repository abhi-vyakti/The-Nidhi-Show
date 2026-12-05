import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Mail, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { activePlatforms, brand, navLinks, type ContentType } from '../data/showData'
import { PlatformIcon } from './PlatformIcons'

type Props = {
  onNav: (href: string, tab?: ContentType) => void
  onPartner: () => void
  /** Current Content Hub tab, so scroll-spy can tell "Episodes" from "Nidhi Explained". */
  hubTab: ContentType
  trackActive: boolean
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      <span className="font-serif text-[15px] font-bold tracking-[0.18em] text-ink sm:text-base">{brand.wordmark}</span>
    </span>
  )
}

const SPY_SECTIONS = ['content-hub', 'about', 'brand-fit', 'media-kit', 'how-it-works', 'guests', 'inquiry'] as const
/** Brand sections all light up the "For Brands" (#brand-fit) link. */
const SPY_ALIAS: Record<string, string> = { 'media-kit': 'brand-fit', 'how-it-works': 'brand-fit' }
type SpySection = (typeof SPY_SECTIONS)[number] | null

/** Scroll-spy: the section crossing the middle band of the viewport is "current". */
function useActiveSection(): SpySection {
  const [active, setActive] = useState<SpySection>(null)
  useEffect(() => {
    const visible = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting)
        setActive((SPY_SECTIONS.find((id) => visible.get(id)) ?? null) as SpySection)
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )
    SPY_SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return active
}

const linkTab = (label: string, tab?: ContentType): ContentType | undefined => tab ?? (label === 'Episodes' ? 'podcast' : undefined)

export function Navbar({ onNav, onPartner, hubTab, trackActive }: Props) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const section = useActiveSection()

  const isCurrent = (label: string, href: string, tab?: ContentType) => {
    const current = section ? (SPY_ALIAS[section] ?? section) : null
    if (href !== `#${current}`) return false
    if (href !== '#content-hub') return true
    // Episodes vs Nidhi Explained share #content-hub — disambiguate by the hub's tab.
    if (trackActive) return label === 'Episodes'
    return linkTab(label, tab) === hubTab
  }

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

  const go = (href: string, tab?: ContentType) => {
    setOpen(false)
    onNav(href, tab)
  }

  return (
    <header
      className={`sticky top-0 z-50 flow-root h-16 px-2 transition-[background-color,backdrop-filter] duration-300 sm:h-18 sm:px-4 print:hidden ${
        scrolled || open ? '' : 'bg-obsidian/60 backdrop-blur-md'
      }`}
    >
      {/* Morphs into a floating glass capsule once the page scrolls (spring easing). */}
      <nav
        className={`relative mx-auto flex items-center justify-between gap-4 transition-[max-width,height,margin,padding,border-radius] duration-[600ms] ease-spring motion-reduce:transition-none ${
          scrolled || open
            ? 'liquid-glass mt-2 h-12 max-w-6xl rounded-[26px] px-3 sm:mt-2.5 sm:h-[3.25rem] sm:px-4'
            : 'mt-0 h-16 max-w-7xl rounded-none px-2 sm:h-18 sm:px-2'
        }`}
        aria-label="Primary"
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          aria-label={`${brand.showName} — back to top`}
          className="inline-flex min-h-11 items-center pl-1"
        >
          <Wordmark />
        </a>

        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((l) => {
            const current = isCurrent(l.label, l.href, l.tab)
            return (
              <a
                key={l.label}
                href={l.href}
                aria-current={current ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  go(l.href, linkTab(l.label, l.tab))
                }}
                className={`group relative inline-flex min-h-11 items-center text-sm font-medium transition-colors hover:text-ink ${
                  current ? 'text-ink' : 'text-muted'
                }`}
              >
                {l.label}
                <span
                  className={`absolute bottom-1.5 left-0 h-px bg-gold transition-all duration-300 group-hover:w-full ${current ? 'w-full' : 'w-0'}`}
                />
              </a>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPartner}
            aria-current={section === 'inquiry' ? 'location' : undefined}
            className={`liquid-press hidden items-center gap-2 rounded-full bg-crimson px-5 text-sm font-semibold text-white hover:bg-crimson-hover sm:inline-flex ${scrolled || open ? 'min-h-10' : 'min-h-11'}`}
          >
            Partner With Us
            <ArrowRight className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`liquid-press grid place-items-center rounded-full border border-white/10 text-ink hover:bg-white/5 lg:hidden ${scrolled || open ? 'size-10' : 'size-11'}`}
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
              className="liquid-glass absolute inset-x-2 top-full z-50 mt-2 rounded-[28px] [--lg-dim:78%] [--lg-blur:24px] sm:inset-x-4 lg:hidden"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <div className="mx-auto max-w-7xl px-5 pb-6 pt-2 sm:px-6">
                <ul className="divide-y divide-white/5">
                  {navLinks.map((l) => {
                    const current = isCurrent(l.label, l.href, l.tab)
                    return (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          aria-current={current ? 'location' : undefined}
                          onClick={(e) => {
                            e.preventDefault()
                            go(l.href, linkTab(l.label, l.tab))
                          }}
                          className={`flex min-h-14 items-center justify-between font-serif text-2xl ${current ? 'text-gold' : 'text-ink'}`}
                        >
                          {l.label}
                          <ArrowRight className="size-5 text-gold" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    onPartner()
                  }}
                  className="liquid-press mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-crimson text-base font-semibold text-white"
                >
                  Partner With Us <ArrowRight className="size-4" />
                </button>
                <div className="mt-5 flex justify-center gap-3">
                  {activePlatforms.map((p) => (
                    <a
                      key={p.key}
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={p.label}
                      className="grid size-11 place-items-center rounded-full border border-white/10 text-muted hover:text-ink"
                    >
                      <PlatformIcon platform={p.key} />
                    </a>
                  ))}
                  <a
                    href={`mailto:${brand.email}`}
                    aria-label={`Email ${brand.email}`}
                    className="grid size-11 place-items-center rounded-full border border-white/10 text-muted hover:text-ink"
                  >
                    <Mail className="size-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* Dims the whole page under the header, wherever the header sits (the preview banner
          pushes it down at the top of the page). Rendered on <body>: the header's blur would
          otherwise trap a fixed overlay inside the header's own box. */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 lg:hidden print:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  )
}
