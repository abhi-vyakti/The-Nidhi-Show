import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { About } from './components/About'
import { BingeTracks } from './components/BingeTracks'
import { BrandFit } from './components/BrandFit'
import { ContentHub } from './components/ContentHub'
import { EpisodeModal } from './components/EpisodeModal'
import { Footer } from './components/Footer'
import { Guests } from './components/Guests'
import { Hero } from './components/Hero'
import { Inquiry, type InquiryPrefill, type InquiryTab } from './components/Inquiry'
import { MediaKit, MediaKitModal, PrintableMediaKit } from './components/MediaKit'
import { BackToTop } from './components/BackToTop'
import { LiquidGlass } from './components/LiquidGlass'
import { Navbar } from './components/Navbar'
import { PartnerDock } from './components/PartnerDock'
import { PartnerProcess } from './components/PartnerProcess'
import { PreviewBar } from './components/PreviewBar'
import { ProposalBanner } from './components/ProposalBanner'
import { TrustStrip } from './components/TrustStrip'
import { packageOptionLabel } from './data/brandDeals'
import { brand, findEpisode, hero, inquiry, type ContentType, type Episode, type TrackId } from './data/showData'
import { readProposal } from './lib/proposal'
import { scrollToId } from './lib/scroll'

// Internal tool: only downloaded when someone opens #pitch-studio.
const PitchStudio = lazy(() => import('./components/PitchStudio').then((m) => ({ default: m.PitchStudio })))

const STUDIO_HASH = '#pitch-studio'

export default function App() {
  const [studio, setStudio] = useState(() => window.location.hash === STUDIO_HASH)
  useEffect(() => {
    const onHash = () => setStudio(window.location.hash === STUDIO_HASH)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (studio) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
          <PitchStudio
            onExit={() => {
              history.replaceState(null, '', window.location.pathname + window.location.search)
              setStudio(false)
            }}
          />
        </Suspense>
      </MotionConfig>
    )
  }
  return <Site />
}

function Site() {
  const [active, setActive] = useState<{ episode: Episode; start: number } | null>(null)
  const [hubTab, setHubTab] = useState<ContentType>('podcast')
  const [track, setTrack] = useState<TrackId | null>(null)
  const [inquiryTab, setInquiryTab] = useState<InquiryTab>('sponsor')
  const [kitOpen, setKitOpen] = useState(false)
  const [prefill, setPrefill] = useState<InquiryPrefill | null>(null)
  const [briefOpen, setBriefOpen] = useState(false)
  const closeBrief = useCallback(() => setBriefOpen(false), [])

  // Personalised proposal link (?for=Brand&cat=health): name the brand, pre-fill the brief.
  const proposal = useMemo(() => readProposal(), [])
  useEffect(() => {
    if (!proposal) return
    document.title = `${proposal.brand ? `${proposal.brand} × ` : ''}${brand.showName} — Partnership Proposal`
    setPrefill({
      nonce: Date.now(),
      values: {
        ...(proposal.brand ? { company: proposal.brand } : {}),
        ...(proposal.category ? { package: packageOptionLabel(proposal.category.packageIndex) } : {}),
      },
    })
  }, [proposal])

  const openEpisode = useCallback((episode: Episode, start = 0) => setActive({ episode, start }), [])
  const closeEpisode = useCallback(() => setActive(null), [])
  const closeKit = useCallback(() => setKitOpen(false), [])

  /** Opens the brief in a panel right where the visitor is, instead of scrolling to the end. */
  const goToInquiry = (tab: InquiryTab) => {
    setInquiryTab(tab)
    setBriefOpen(true)
  }

  const handleNav = (href: string, tab?: ContentType) => {
    if (tab) {
      setTrack(null)
      setHubTab(tab)
    }
    scrollToId(href)
  }

  const selectTrack = (t: TrackId) => {
    setTrack(t)
    // wait a frame so the banner mounts before scrolling
    requestAnimationFrame(() => scrollToId('content-hub'))
  }

  const changeHubTab = (t: ContentType) => {
    setTrack(null)
    setHubTab(t)
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Screen UI — hidden in print, so the media-kit PDF (and Ctrl+P) shows only the kit. */}
      <div className="print:hidden">
      {proposal ? <ProposalBanner proposal={proposal} onView={() => scrollToId('brand-fit')} /> : <PreviewBar />}
      <Navbar onNav={handleNav} onPartner={() => goToInquiry('sponsor')} hubTab={hubTab} trackActive={track !== null} />
      <main>
        <Hero onWatchFeatured={() => openEpisode(findEpisode(hero.featuredEpisodeId)!)} onWorkWith={() => scrollToId('story')} />
        <TrustStrip />
        <BingeTracks activeTrack={track} onSelect={selectTrack} />
        <ContentHub tab={hubTab} onTab={changeHubTab} track={track} onClearTrack={() => setTrack(null)} onOpen={(e) => openEpisode(e)} />
        <About />
        {/* Brand path: proof → packages → how it works. Guest path follows. Both end at the form. */}
        <BrandFit
          brandName={proposal?.brand || undefined}
          initialCategory={proposal?.category?.key}
          onOpenEpisode={(e) => openEpisode(e)}
          onSendPlan={(values) => {
            setPrefill({ nonce: Date.now(), values })
            goToInquiry('sponsor')
          }}
        />
        <MediaKit
          onOpenKit={() => setKitOpen(true)}
          onOpenEpisode={(e) => openEpisode(e)}
          onBook={(i) => {
            setPrefill({ nonce: Date.now(), values: { package: packageOptionLabel(i), budget: inquiry.budgets[i + 1] } })
            goToInquiry('sponsor')
          }}
        />
        <PartnerProcess onStart={() => goToInquiry('sponsor')} />
        <Guests onPitch={() => goToInquiry('guest')} onWatch={() => openEpisode(findEpisode(hero.featuredEpisodeId)!)} />
        <Inquiry tab={inquiryTab} onTab={setInquiryTab} prefill={prefill} drawer={briefOpen} onCloseDrawer={closeBrief} />
      </main>
      <Footer onNav={handleNav} />
      <BackToTop />
      <PartnerDock onOpen={() => goToInquiry('sponsor')} hidden={briefOpen || kitOpen || active !== null} />
      <LiquidGlass />
      </div>
      <PrintableMediaKit preparedFor={proposal?.brand} />

      <EpisodeModal episode={active?.episode ?? null} initialSeconds={active?.start} onClose={closeEpisode} />
      <MediaKitModal
        open={kitOpen}
        onClose={closeKit}
        onRequestDeck={() => {
          setKitOpen(false)
          goToInquiry('sponsor')
        }}
      />
    </MotionConfig>
  )
}
