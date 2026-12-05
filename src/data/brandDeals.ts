/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  BRAND DEALS — everything the site uses to help brands say "yes" faster.
 *  Search for "REPLACE" to find values to confirm with Nidhi's team.
 *
 *  Why this exists (research summary, Dec 2026):
 *   • Brands shortlist on audience FIT and verifiable PROOF, not follower counts alone.
 *   • Stale or inconsistent numbers are a red flag → every stat links to its public source
 *     and carries an "as of" date.
 *   • Most creator deals start with an outbound pitch: short, personalised, category-specific,
 *     followed up after ~7 days → the Pitch Studio (#pitch-studio) generates exactly that,
 *     plus a personalised proposal link (?for=Brand&cat=health).
 *   • India-specific: ASCI requires a clear ad disclosure on every paid integration — brands
 *     (and their legal teams) look for creators who already follow it.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { getPlatform, platformStats, sponsorPackages } from './showData'

export type BrandCategoryKey = 'health' | 'fintech' | 'edtech' | 'defence' | 'consumer' | 'public'

export interface BrandCategory {
  key: BrandCategoryKey
  label: string
  short: string
  /** One-line "why this audience" argument shown to brands in this category. */
  angle: string
  /** Concrete integration idea, so the brand can picture the campaign. */
  integration: string
  /** Real episodes that prove the category fits (YouTube IDs from showData.episodes). */
  proofEpisodes: string[]
  /** Index into sponsorPackages, or null → "Custom / Not sure". */
  packageIndex: number | null
  /** Brand TYPES to prospect (internal Pitch Studio only — never shown as partners). */
  prospectTypes: string[]
}

export const brandCategories: BrandCategory[] = [
  {
    key: 'health',
    label: 'Health, Diagnostics & Insurance',
    short: 'Health',
    angle:
      'Doctor-led conversations with Padma Shri specialists, told in Hindi to families who make health and insurance decisions together.',
    integration: 'A 60–90s host read inside a doctor episode, plus a myth-busting Short that drives to a check-up or policy page.',
    proofEpisodes: ['1ipJLMDhNj8', 'zM6gXN7Enls'],
    packageIndex: 0,
    prospectTypes: ['Diagnostic lab chains', 'Health & term insurers', 'Hospital networks', 'Nutrition & wellness D2C', 'Health-tech apps'],
  },
  {
    key: 'fintech',
    label: 'Fintech, Investing & Insurance',
    short: 'Fintech',
    angle:
      'Working professionals and first-time investors who trust a newsroom voice to explain money without the hype.',
    integration: 'A Nidhi Explained money briefing (e.g. “What a SIP really costs you”) with a pinned, UTM-tracked app link.',
    proofEpisodes: ['u8lq0lkmdjI', '1wQVKUFgA2Y', 'zM6gXN7Enls'],
    packageIndex: 1,
    prospectTypes: ['Stock-broking & investing apps', 'Mutual fund houses', 'Neo-banks & credit cards', 'Insurance aggregators', 'Personal-finance education'],
  },
  {
    key: 'edtech',
    label: 'EdTech, Upskilling & Careers',
    short: 'EdTech',
    angle: 'Ambitious youth and early-career viewers — the audience behind the 1.4M+ viral career-advice Short.',
    integration: 'A career-mindset episode with a host-read and a Shorts series pointing to a course or scholarship test.',
    proofEpisodes: ['zM6gXN7Enls', '1wQVKUFgA2Y', 'cRLiP82qkYA'],
    packageIndex: 1,
    prospectTypes: ['Test-prep platforms', 'Upskilling & certification', 'Online degrees', 'Job & career platforms', 'Language learning'],
  },
  {
    key: 'defence',
    label: 'Defence, Aerospace & Nation-building',
    short: 'Defence',
    angle:
      'India’s most engaged defence and geopolitics audience — veterans, aspirants and policy watchers — in a calm, credible setting.',
    integration: 'Title partnership on a defence special (Independence Day or Republic Day) with a branded panel conversation.',
    proofEpisodes: ['fed547_nFss', 'v3MGb2niBXY', 'T0nQLFdFMkM'],
    packageIndex: 2,
    prospectTypes: ['Defence & aerospace manufacturers', 'Defence-exam coaching', 'Infrastructure & engineering', 'Rugged / outdoor gear', 'Heritage & patriotic brands'],
  },
  {
    key: 'consumer',
    label: 'Consumer, D2C & Entertainment',
    short: 'Consumer',
    angle: 'Warm, nostalgic and human stories — Bollywood legends, the Voice of Bigg Boss — that families watch together.',
    integration: 'A natural product moment inside a culture or human-stories episode, cut into Reels for Instagram’s 1.2M+ followers.',
    proofEpisodes: ['W2iKGLyzmtw', 'xI0ZqMnzsus', 'w7JXMU7q6TU'],
    packageIndex: null,
    prospectTypes: ['Consumer electronics', 'Home & kitchen D2C', 'OTT & entertainment launches', 'Ethnic wear & lifestyle', 'Travel & hospitality'],
  },
  {
    key: 'public',
    label: 'Government & Public Awareness',
    short: 'Public sector',
    angle: 'Clear, non-sensational explainers on national affairs — trusted for awareness campaigns that need credibility.',
    integration: 'A Nidhi Explained awareness briefing in Hindi, plus a long-form expert conversation on the campaign theme.',
    proofEpisodes: ['TLUvIZWpeS4', 'T0nQLFdFMkM', '1ipJLMDhNj8'],
    packageIndex: 2,
    prospectTypes: ['PSU banks & insurers', 'Public-health campaigns', 'Tourism boards', 'Skilling missions', 'Financial-literacy drives'],
  },
]

/** The exact option text used by the inquiry form's "Package of interest" select. */
export const packageOptionLabel = (i: number | null) =>
  i === null || !sponsorPackages[i] ? 'Custom / Not sure' : `${sponsorPackages[i].title} (${sponsorPackages[i].budget})`
export const packageOptions = [...sponsorPackages.map((_, i) => packageOptionLabel(i)), packageOptionLabel(null)]

export const getBrandCategory = (key: string | null | undefined) => brandCategories.find((c) => c.key === key)

// REPLACE: update this whenever the channel numbers above are refreshed (brands check freshness).
export const audienceAsOf = 'December 2026'

/** Every headline number links to the public page where a brand can verify it themselves. */
export const verifiableProof = [
  {
    value: platformStats.youtube ?? '',
    label: 'YouTube subscribers',
    href: getPlatform('youtube').url,
    cta: 'Verify on YouTube',
  },
  {
    value: platformStats.instagram ?? '',
    label: 'Instagram followers',
    href: getPlatform('instagram').url,
    cta: 'Verify on Instagram',
  },
  {
    value: '1.4M+',
    label: 'Views on a single career-advice Short',
    href: 'https://www.youtube.com/watch?v=zM6gXN7Enls',
    cta: 'Watch the Short',
  },
  {
    value: '160K+',
    label: 'Views on the most-watched long-form episode',
    href: 'https://www.youtube.com/watch?v=1wQVKUFgA2Y',
    cta: 'Watch the episode',
  },
]

/**
 * REPLACE: add real past brand collaborations and results here — this is the single most
 * persuasive thing a brand can see. Sections stay hidden until there is at least one entry,
 * so nothing is ever invented.
 */
export interface CaseStudy {
  brand: string
  category: string
  goal: string
  format: string
  results: string[] // e.g. ['2.1L views in 7 days', '4,800 link clicks', 'CTR 3.2%']
  link?: string
}
export const caseStudies: CaseStudy[] = []

export interface Testimonial {
  quote: string
  name: string
  role: string // e.g. 'Brand Manager, Acme Health'
}
export const testimonials: Testimonial[] = []

/** Brands Nidhi has worked with (as host or anchor) — rendered as a text logo row when non-empty. */
export const pastPartners: string[] = [] // REPLACE: e.g. ['Brand A', 'Brand B']

export const partnershipSteps = [
  { title: 'Share your brief', body: 'Two minutes: brand, goal, budget range. Or build a plan below and send it in one tap.' },
  { title: 'Proposal in 48 hours', body: 'A category-specific plan: episodes, formats, timeline and indicative investment.' },
  { title: 'Script & approval', body: 'Nidhi writes the host read in her own voice; your team approves before anything goes live.' },
  { title: 'Go live & report', body: 'ASCI-compliant disclosure, UTM-tracked links and a performance report with platform analytics.' },
]

export const brandFaq = [
  {
    q: 'Do you disclose paid partnerships?',
    a: 'Always. Every integration carries a clear paid-partnership disclosure in line with ASCI’s influencer advertising guidelines — it protects your brand as much as ours.',
  },
  {
    q: 'Who writes the integration?',
    a: 'Nidhi delivers it in her own words so it sounds like editorial trust, not an ad. You share key messages and must-say claims; your team approves the final script.',
  },
  {
    q: 'Can we run a smaller pilot first?',
    a: 'Yes. A one-month pilot (₹1–3 Lakh indicative) lets you test response before committing to a quarterly category partnership.',
  },
  {
    q: 'What does category exclusivity mean?',
    a: 'No competing brand in your category appears on the show for the agreed window (90 days on quarterly packages, 6 months on half-year).',
  },
  {
    q: 'How do you report results?',
    a: 'UTM-tracked links in descriptions and pinned comments, plus screenshots of YouTube and Instagram analytics for every deliverable — reach, watch time and clicks.',
  },
  {
    q: 'Can we use the content in our own ads?',
    a: 'Usage rights (including running ads through Nidhi’s handle) are available as an add-on and quoted separately from the creative fee.',
  },
]

/** Building blocks for the on-page campaign planner. Prices are deliberately not shown per item. */
export const campaignGoals = [
  { key: 'awareness', label: 'Awareness', hint: 'Reach & recall in Hindi-speaking India' },
  { key: 'consideration', label: 'Consideration', hint: 'Explain a product people need to trust' },
  { key: 'action', label: 'Downloads / Leads', hint: 'Tracked clicks, sign-ups or app installs' },
] as const

export const campaignDurations = [
  { key: 'pilot', label: '1-month pilot', budget: '₹1–3 Lakh (pilot)' },
  { key: 'quarter', label: 'Quarter (3 months)', budget: null },
  { key: 'half', label: 'Half-year', budget: null },
] as const

export const campaignFormats = [
  'Host-read in long-form episodes',
  'Dedicated Nidhi Explained briefing',
  'Shorts / Reels cut-downs',
  'Instagram collab post',
  'Community post + pinned link',
  'Usage rights for paid ads',
  'Category exclusivity',
] as const

/** Off-site channels where brands actively search for creators (shown in the Pitch Studio). */
export const discoveryChannels = [
  {
    name: 'YouTube Creator Partnerships (formerly BrandConnect)',
    why: 'Brands search creators inside Google Ads & DV360. Set your rates and share channel insights in YouTube Studio to be surfaced more often.',
    href: 'https://support.google.com/youtube/answer/9385307?hl=en&co=GENIE.CountryCode%3DIN',
  },
  {
    name: 'Instagram creator marketplace',
    why: 'Turn on the professional dashboard’s partnership settings so brands can find and message you through Meta.',
    href: '',
  },
  {
    name: 'Indian influencer platforms',
    why: 'Agencies shortlist from discovery tools such as Qoruz, Winkl, Plixxo and Kofluence — claim and complete your profile.',
    href: '',
  },
]
