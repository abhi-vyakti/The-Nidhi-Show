import { useState, type SyntheticEvent } from 'react'
import { ytThumb, type ThumbVariant } from '../data/showData'

const chain: ThumbVariant[] = ['maxresdefault', 'sddefault', 'mqdefault']

/**
 * Sharp, native-16:9 YouTube thumbnail.
 *  maxresdefault (1280×720) → sddefault (640×480, letterboxed 4:3: scaled 1.34× so the
 *  black bars fall outside the 16:9 frame) → mqdefault (320×180).
 * YouTube sometimes answers a missing size with a 120×90 grey placeholder and HTTP 200,
 * so tiny images are treated as failures too.
 *
 * `vertical` renders a 9:16 Short from its original frame (oardefault), centred over a
 * blurred ambient copy, so there are no harsh pillarbox stripes.
 */
export function YouTubeThumb({
  id,
  maxres = true,
  vertical = false,
  eager = false,
  className = '',
}: {
  id: string
  maxres?: boolean
  vertical?: boolean
  eager?: boolean
  className?: string
}) {
  const [step, setStep] = useState(maxres ? 0 : 1)
  const [verticalFailed, setVerticalFailed] = useState(false)
  const loading = eager ? 'eager' : 'lazy'

  if (vertical && !verticalFailed) {
    const src = ytThumb(id, 'oardefault')
    const fail = () => setVerticalFailed(true)
    return (
      <span className={`relative block size-full overflow-hidden ${className}`}>
        <img src={src} alt="" aria-hidden loading={loading} decoding="async" className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-xl" />
        <img
          src={src}
          alt=""
          loading={loading}
          decoding="async"
          onError={fail}
          onLoad={(e) => e.currentTarget.naturalWidth <= 120 && fail()}
          className="relative mx-auto h-full w-auto object-contain shadow-2xl shadow-black/60"
        />
      </span>
    )
  }

  const variant = chain[Math.min(step, chain.length - 1)]
  const next = () => setStep((s) => (s < chain.length - 1 ? s + 1 : s))
  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    if (e.currentTarget.naturalWidth <= 120) next()
  }
  return (
    <span className={`relative block size-full overflow-hidden ${className}`}>
      <img
        src={ytThumb(id, variant)}
        alt=""
        loading={loading}
        decoding="async"
        onError={next}
        onLoad={onLoad}
        className={`size-full object-cover ${variant === 'sddefault' ? 'scale-[1.34]' : ''}`}
      />
    </span>
  )
}
