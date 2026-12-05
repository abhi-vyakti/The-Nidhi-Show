import { getBrandCategory, type BrandCategory } from '../data/brandDeals'

/**
 * Personalised proposal mode. A link like
 *   https://abhi-vyakti.github.io/The-Nidhi-Show---CC/?for=Acme%20Health&cat=health
 * turns the site into a proposal "prepared for Acme Health": a banner names the brand, the
 * brand-fit section opens on their category, and the inquiry form is pre-filled.
 */
export interface Proposal {
  brand: string
  category?: BrandCategory
}

/** Strip anything that isn't a plausible brand-name character; cap the length. */
export function cleanBrand(raw: string) {
  return raw
    .replace(/[^\p{L}\p{N}\s&'’.,()+\-/]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
}

export function readProposal(search = window.location.search): Proposal | null {
  const params = new URLSearchParams(search)
  const brand = cleanBrand(params.get('for') ?? '')
  const category = getBrandCategory(params.get('cat'))
  if (!brand && !category) return null
  return { brand, category }
}

/** Base URL of the live site without query or hash (works locally and on GitHub Pages). */
export function siteBaseUrl() {
  const { origin, pathname } = window.location
  return origin + pathname
}

export function proposalLink(brand: string, categoryKey?: string) {
  const params = new URLSearchParams()
  const b = cleanBrand(brand)
  if (b) params.set('for', b)
  if (categoryKey) params.set('cat', categoryKey)
  const q = params.toString()
  return `${siteBaseUrl()}${q ? `?${q}` : ''}`
}
