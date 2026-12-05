import { MotionConfig } from 'framer-motion'
import { useCallback, useState } from 'react'
import { About } from './components/About'
import { BingeTracks } from './components/BingeTracks'
import { ContentHub } from './components/ContentHub'
import { EpisodeModal } from './components/EpisodeModal'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Inquiry, type InquiryTab } from './components/Inquiry'
import { MediaKit, MediaKitModal, PrintableMediaKit } from './components/MediaKit'
import { BackToTop } from './components/BackToTop'
import { Navbar } from './components/Navbar'
import { PreviewBar } from './components/PreviewBar'
import { TrustStrip } from './components/TrustStrip'
import { findEpisode, hero, type ContentType, type Episode, type TrackId } from './data/showData'
import { scrollToId } from './lib/scroll'

export default function App() {
  const [active, setActive] = useState<{ episode: Episode; start: number } | null>(null)
  const [hubTab, setHubTab] = useState<ContentType>('podcast')
  const [track, setTrack] = useState<TrackId | null>(null)
  const [inquiryTab, setInquiryTab] = useState<InquiryTab>('sponsor')
  const [kitOpen, setKitOpen] = useState(false)

  const openEpisode = useCallback((episode: Episode, start = 0) => setActive({ episode, start }), [])
  const closeEpisode = useCallback(() => setActive(null), [])
  const closeKit = useCallback(() => setKitOpen(false), [])

  const goToInquiry = (tab: InquiryTab) => {
    setInquiryTab(tab)
    scrollToId('inquiry')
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
      {/* Screen UI — hidden when printing, so "Download 1-Page PDF" prints only the kit. */}
      <div className="print:hidden">
      <PreviewBar />
      <Navbar onNav={handleNav} onPartner={() => goToInquiry('sponsor')} hubTab={hubTab} trackActive={track !== null} />
      <main>
        <Hero onWatchFeatured={() => openEpisode(findEpisode(hero.featuredEpisodeId)!)} onSponsor={() => goToInquiry('sponsor')} />
        <TrustStrip />
        <BingeTracks activeTrack={track} onSelect={selectTrack} />
        <ContentHub tab={hubTab} onTab={changeHubTab} track={track} onClearTrack={() => setTrack(null)} onOpen={(e) => openEpisode(e)} />
        <About />
        <MediaKit onOpenKit={() => setKitOpen(true)} />
        <Inquiry tab={inquiryTab} onTab={setInquiryTab} />
      </main>
      <Footer onNav={handleNav} />
      <BackToTop />
      </div>
      <PrintableMediaKit />

      <EpisodeModal episode={active?.episode ?? null} initialSeconds={active?.start} onClose={closeEpisode} />
      <MediaKitModal
        open={kitOpen}
        onClose={closeKit}
        onRequestDeck={() => {
          setKitOpen(false)
          setInquiryTab('sponsor')
          // let the modal unlock body scroll before scrolling
          setTimeout(() => scrollToId('inquiry'), 80)
        }}
      />
    </MotionConfig>
  )
}
