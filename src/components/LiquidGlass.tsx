import { useEffect } from 'react'

/**
 * Site-wide support for the Liquid Glass material in index.css:
 *  - moves the glint on whichever `.liquid-glass` element the pointer is over
 *    (one listener, throttled to one update per frame);
 *  - in Chromium, which can run SVG filters in backdrop-filter, turns on real
 *    refraction for `.liquid-refract` elements and renders that filter.
 */
export function LiquidGlass() {
  useEffect(() => {
    const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands
    const chromium = Boolean(brands?.some((b) => /Chromium/i.test(b.brand)))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (chromium && !reduce) document.documentElement.classList.add('lg-refract')

    if (!window.matchMedia('(hover: hover)').matches) return
    let frame = 0
    let last: PointerEvent | null = null
    const update = () => {
      frame = 0
      const e = last
      if (!e || !(e.target instanceof Element)) return
      const el = e.target.closest<HTMLElement>('.liquid-glass')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--gx', `${Math.round(e.clientX - r.left)}px`)
      el.style.setProperty('--gy', `${Math.round(e.clientY - r.top)}px`)
    }
    const onMove = (e: PointerEvent) => {
      last = e
      if (!frame) frame = requestAnimationFrame(update)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <svg aria-hidden width="0" height="0" className="pointer-events-none absolute" focusable="false">
      <filter id="lg-refract" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        {/* Slow, smooth noise: the "liquid" the backdrop is bent through. */}
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="2" seed="11" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2" result="map" />
        {/* Each colour channel bends a little differently: chromatic dispersion. */}
        <feDisplacementMap in="SourceGraphic" in2="map" scale="30" xChannelSelector="R" yChannelSelector="G" result="dr" />
        <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="26" xChannelSelector="R" yChannelSelector="G" result="dg" />
        <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="22" xChannelSelector="R" yChannelSelector="G" result="db" />
        <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" />
      </filter>
    </svg>
  )
}
