import { useState, type SyntheticEvent } from 'react'
import { thumbFallbackUrl, thumbUrl } from '../data/showData'

/**
 * Native 16:9 YouTube thumbnail. Tries maxresdefault (1280×720) and falls back to
 * mqdefault (320×180, always present, no letterbox bars). YouTube occasionally serves a
 * 120×90 grey placeholder with a 200 status instead of a 404, so that is caught too.
 */
export function YouTubeThumb({
  id,
  maxres = true,
  className = '',
  alt = '',
}: {
  id: string
  maxres?: boolean
  className?: string
  alt?: string
}) {
  const [src, setSrc] = useState(maxres ? thumbUrl(id) : thumbFallbackUrl(id))
  const fallback = thumbFallbackUrl(id)
  const useFallback = () => {
    if (src !== fallback) setSrc(fallback)
  }
  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    if (e.currentTarget.naturalWidth <= 120) useFallback()
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={useFallback} onLoad={onLoad} className={className} />
}
