/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE NIDHI SHOW — single source of truth for every editable piece of content.
 *  Search for "REPLACE" to find values that should be confirmed or swapped
 *  before going live (links, show notes, chapter timestamps, packages).
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── Types ────────────────────────────────────────────────────────────────────
export type ContentType = 'podcast' | 'explainer'

export type TrackId = 'defense-nation' | 'mindset-growth' | 'health-science' | 'politics-culture'

export type Category =
  | 'Defense & Geopolitics'
  | 'Mindset & Success'
  | 'Health & Wellness'
  | 'Human Stories & Psychology'
  | 'National Affairs'
  | 'Business & Economy'
  | 'Culture & Cinema'

export interface Chapter {
  time: string
  seconds: number
  label: string
}

export interface Episode {
  id: string // YouTube video ID
  type: ContentType
  title: string
  guest?: string
  category: Category
  duration: string
  /** Social-proof badge. Only standout numbers/labels — low counts dilute the 333K+ / 1.2M+ headline. */
  badge?: string
  track: TrackId
  /** Set false when YouTube has no 1280×720 frame for this video (starts at sddefault instead). */
  hasMaxresThumb?: boolean
  /** Vertical YouTube Short: rendered from the 9:16 original over a blurred backdrop. */
  vertical?: boolean
  summary: string
  keyTakeaways: [string, string, string]
  chapters: Chapter[]
}

export type PlatformKey = 'youtube' | 'instagram' | 'linkedin' | 'spotify' | 'apple'

// ── Helpers ──────────────────────────────────────────────────────────────────
// maxresdefault (1280×720) and mqdefault (320×180) are native 16:9 — no letterbox bars.
// Not every video has a maxres frame, so <YouTubeThumb> falls back to mqdefault on error.
// Thumbnail chain (see <YouTubeThumb>): maxresdefault 1280×720 → sddefault 640×480
// (letterboxed 4:3, scaled 1.34× to a clean 16:9) → mqdefault 320×180.
// Shorts use oardefault, the original 9:16 frame.
export type ThumbVariant = 'maxresdefault' | 'sddefault' | 'mqdefault' | 'oardefault'
export const ytThumb = (id: string, variant: ThumbVariant) => `https://i.ytimg.com/vi/${id}/${variant}.jpg`
export const watchUrl = (id: string, seconds = 0) =>
  `https://www.youtube.com/watch?v=${id}${seconds > 0 ? `&t=${seconds}s` : ''}`
export const embedUrl = (id: string, seconds = 0) =>
  `https://www.youtube.com/embed/${id}?autoplay=1&start=${seconds}&rel=0`

// ── Brand & contact ──────────────────────────────────────────────────────────
export const brand = {
  showName: 'The Nidhi Show',
  wordmark: 'THE NIDHI SHOW',
  host: 'Nidhi Vasandani',
  hostRole: 'Founder & Managing Director',
  location: 'Noida, India',
  email: 'nidhi.media@gmail.com',
  explainerName: 'Nidhi Explained',
  previewBar: 'Interactive Concept Preview tailored for Nidhi Vasandani • Built by Abhijeet Barik',
}

// `verified: false` channels are not rendered anywhere (no dead "Coming Soon" pills, never
// links to a platform's generic homepage). Flip to true once the real URL is in place.
export interface Platform {
  key: PlatformKey
  label: string
  url: string
  handle: string
  verified: boolean
}

export const platforms: Platform[] = [
  { key: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@nidhivasandani19', handle: '@nidhivasandani19', verified: true },
  { key: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/vasandaninidhi', handle: '@vasandaninidhi', verified: true },
  // REPLACE: exact LinkedIn profile URL for "Nidhi Vasandani — The Nidhi Show", then set verified: true
  { key: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com', handle: 'Nidhi Vasandani — The Nidhi Show', verified: false },
  // REPLACE: Spotify show URL, then set verified: true
  { key: 'spotify', label: 'Spotify', url: 'https://open.spotify.com', handle: 'The Nidhi Show', verified: false },
  // REPLACE: Apple Podcasts show URL, then set verified: true
  { key: 'apple', label: 'Apple Podcasts', url: 'https://podcasts.apple.com', handle: 'The Nidhi Show', verified: false },
]

export const getPlatform = (key: PlatformKey) => platforms.find((p) => p.key === key)!
/** Only channels with real URLs are ever rendered. */
export const activePlatforms = platforms.filter((p) => p.verified)
/** Optional audience stat shown next to a channel label. */
export const platformStats: Partial<Record<PlatformKey, string>> = { youtube: '333K+', instagram: '1.2M+' }

// ── Images ───────────────────────────────────────────────────────────────────
// Relative paths resolve from public/ both locally and on GitHub Pages.
export const images = {
  portrait: './images/nidhi-portrait.jpg', // REPLACE: swap for a newer HD portrait if desired (keep <140 KB)
  portraitWebp: './images/nidhi-portrait.webp',
  // Local copy of https://images.unsplash.com/photo-1590602847861-f357a9332bbc (Unsplash licence)
  studio: './images/studio.jpg', // REPLACE: swap with Nidhi's real Noida studio photo
  studioWebp: './images/studio.webp',
}

// ── Hero ─────────────────────────────────────────────────────────────────────
export const hero = {
  eyebrow: 'New episodes every week • Hindi & Hinglish',
  headlineA: 'Hardwork Has No Alternatives.', // REPLACE: confirm Nidhi's exact spelling ("Hardwork" vs "Hard Work")
  headlineB: 'Stories That Move India.',
  hindiTagline: 'सच्ची बातचीत • निडर पत्रकारिता',
  subheadline:
    'Two decades in India’s biggest newsrooms — TV9 Bharatvarsh, Republic Bharat, ABP News, Zee Business. Now, unhurried long-form conversations with the people shaping the nation, and sharp daily briefings that cut through the noise.',
  primaryCta: 'Watch Latest Episode',
  secondaryCta: 'Sponsor or Pitch a Guest',
  portraitPill: '1.5M+ FOLLOWERS • NOIDA', // 333K+ YouTube + 1.2M+ Instagram
  featuredEpisodeId: '1wQVKUFgA2Y', // the "Most Watched" card + "Watch Latest Episode" button
  featuredLabel: 'MOST WATCHED • 160K+ VIEWS',
}

// ── Authority ────────────────────────────────────────────────────────────────
export const networks = ['TV9 BHARATVARSH', 'REPUBLIC BHARAT', 'ABP NEWS', 'ZEE BUSINESS', 'INDIA NEWS', 'SAHARA SAMAY']

export const networkBadges = ['TV9 Bharatvarsh', 'Republic Bharat', 'ABP News', 'Zee Business', 'India News / News X', 'Sahara Samay']

export const metrics = [
  { value: '333K+', label: 'YouTube Subscribers' },
  { value: '1.2M+', label: 'Instagram Followers' },
  { value: '2,500+', label: 'Videos Published' },
  { value: '20+ Yrs', label: 'Broadcast Journalism Legacy' },
]

export const guestArchetypes = [
  'Padma Shri Doctors',
  'Retired Generals',
  'Former Ambassadors',
  'Kargil War Veterans',
  'Bollywood Legends',
  'Motivational Icons',
  'Voices of Indian TV',
  'Behavioural Experts',
  'Policy Analysts',
  'First-Gen Founders',
]

// ── Binge tracks ─────────────────────────────────────────────────────────────
export const bingeTracks: { id: TrackId; title: string; hindi: string; description: string }[] = [
  {
    id: 'defense-nation',
    title: 'Defense & Nation',
    hindi: 'राष्ट्र और सुरक्षा',
    description: 'Generals, ambassadors and Kargil heroes on war, borders and India’s place in a restless world.',
  },
  {
    id: 'mindset-growth',
    title: 'Mindset & Growth',
    hindi: 'सोच और सफलता',
    description: 'Intention over motivation. Honest conversations on failure, discipline and building a life.',
  },
  {
    id: 'health-science',
    title: 'Health & Science',
    hindi: 'सेहत और विज्ञान',
    description: 'India’s top doctors and researchers on the habits, myths and science that decide how we live.',
  },
  {
    id: 'politics-culture',
    title: 'Politics & Culture',
    hindi: 'राजनीति और संस्कृति',
    description: 'Power, money and cinema — the stories behind the headlines, decoded with a newsroom eye.',
  },
]

export const categories: ('All' | Category)[] = [
  'All',
  'Defense & Geopolitics',
  'Mindset & Success',
  'Health & Wellness',
  'Human Stories & Psychology',
  'National Affairs',
  'Business & Economy',
  'Culture & Cinema',
]

// ── Episodes ─────────────────────────────────────────────────────────────────
// REPLACE: summaries, takeaways and chapter timestamps are editorial drafts —
// verify each against the published video before launch.
export const episodes: Episode[] = [
  // ── The Nidhi Show — flagship podcasts ──
  {
    id: '1wQVKUFgA2Y',
    type: 'podcast',
    title: 'Motivation Won’t Make You Successful, Your Intention Will!',
    guest: 'Sonu Sharma',
    category: 'Mindset & Success',
    duration: '1:10:35',
    badge: '160K+ Views',
    track: 'mindset-growth',
    summary:
      'India’s most-watched motivational speaker on why the hit of a viral video fades by morning — and how a clear intention, not hype, is what actually keeps you moving on the hard days.',
    keyTakeaways: [
      'Motivation is an emotion; intention is a decision — build on the one that survives a bad week.',
      'Small daily systems beat big annual resolutions for students and young professionals alike.',
      'Your environment and the five people around you quietly decide your ceiling.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'Why motivation fades by morning' },
      { time: '12:40', seconds: 760, label: 'Intention vs. motivation' },
      { time: '31:15', seconds: 1875, label: 'Habits that outlast the hype' },
      { time: '54:20', seconds: 3260, label: 'Sonu’s rules for young India' },
    ],
  },
  {
    id: 'w7JXMU7q6TU',
    type: 'podcast',
    title: 'Can Your Fingertips Reveal Your Personality?',
    guest: 'Naagru Vikaas',
    category: 'Human Stories & Psychology',
    duration: '1:14:35',
    track: 'mindset-growth',
    summary:
      'A deep dive into dermatoglyphics — the study of fingerprint patterns — and the bold claims around personality and talent. Nidhi asks the sceptic’s questions so you don’t have to.',
    keyTakeaways: [
      'What fingerprint-pattern analysis claims to measure — and where the evidence is thin.',
      'Self-awareness tools are most useful as conversation starters, not verdicts.',
      'Parents should weigh any “talent test” against a child’s real interests and effort.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'What is dermatoglyphics?' },
      { time: '14:10', seconds: 850, label: 'Fingerprint patterns & personality' },
      { time: '38:45', seconds: 2325, label: 'Science vs. scepticism' },
      { time: '1:02:30', seconds: 3750, label: 'Careers, children & self-awareness' },
    ],
  },
  {
    id: 'W2iKGLyzmtw',
    type: 'podcast',
    title: '5 Decades of Bollywood, Struggles & Vivek Oberoi',
    guest: 'Suresh Oberoi',
    category: 'Culture & Cinema',
    duration: '1:50:57',
    track: 'politics-culture',
    summary:
      'From radio and theatre to fifty years in Hindi cinema, the veteran actor looks back on rejection, reinvention and what it was like to watch his son Vivek take on the same industry.',
    keyTakeaways: [
      'A voice and a craft can carry you through decades when the spotlight moves on.',
      'How the business of Bollywood changed — from studio loyalty to streaming algorithms.',
      'A father’s honest take on fame, setbacks and staying grounded as a family.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'The early years & the move to Mumbai' },
      { time: '22:30', seconds: 1350, label: 'Radio, theatre & the first break' },
      { time: '58:10', seconds: 3490, label: 'Five decades of a changing industry' },
      { time: '1:31:00', seconds: 5460, label: 'Raising Vivek Oberoi' },
    ],
  },
  {
    id: 'v3MGb2niBXY',
    type: 'podcast',
    title: 'Iran–Israel Conflict: Is World War 3 Coming?',
    guest: 'Amb. Deepak Vohra',
    category: 'Defense & Geopolitics',
    duration: '39:37',
    track: 'defense-nation',
    summary:
      'A former Indian ambassador separates signal from noise on the Iran–Israel escalation — the proxies, the oil routes, the great-power stakes — and what it all means for India.',
    keyTakeaways: [
      'Why this conflict is fought as much through proxies and shipping lanes as on the front line.',
      'The real triggers that would turn a regional war into a global one.',
      'India’s balancing act: energy security, diaspora safety and strategic autonomy.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'Setting the stage: Iran vs. Israel' },
      { time: '8:20', seconds: 500, label: 'Proxies, oil & the Gulf' },
      { time: '19:45', seconds: 1185, label: 'Is World War 3 a real risk?' },
      { time: '31:10', seconds: 1870, label: 'What it means for India' },
    ],
  },
  {
    id: 'fed547_nFss',
    type: 'podcast',
    title: 'Operation Sindoor, China Border & India’s Defense Readiness',
    guest: 'Maj. Gen. GD Bakshi (Retd.)',
    category: 'Defense & Geopolitics',
    duration: '1:27:40',
    track: 'defense-nation',
    hasMaxresThumb: false, // maxresdefault.jpg returns 404 for this video → starts at sddefault
    summary:
      'One of India’s most outspoken military voices breaks down Operation Sindoor, the pressure on the China border and whether India’s forces are ready for a two-front future.',
    keyTakeaways: [
      'What Operation Sindoor signalled about India’s new deterrence doctrine.',
      'China’s border strategy is patient and incremental — and needs a long-term answer.',
      'Modernisation, jointness and self-reliance in defence manufacturing are non-negotiable.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'Operation Sindoor explained' },
      { time: '18:30', seconds: 1110, label: 'China’s border playbook' },
      { time: '44:15', seconds: 2655, label: 'Is India’s military ready?' },
      { time: '1:10:00', seconds: 4200, label: 'A message to young Indians' },
    ],
  },
  {
    id: 'T0nQLFdFMkM',
    type: 'podcast',
    title: 'Kargil War Hero: Ultimate Story of Sacrifice & Courage',
    guest: 'Capt. Yashika Hatwal Tyagi',
    category: 'Defense & Geopolitics',
    duration: '1:23:18',
    track: 'defense-nation',
    summary:
      'One of the first women officers to serve during the Kargil War shares a story of duty, loss and resilience — and what courage looks like long after the war ends.',
    keyTakeaways: [
      'Courage is often quiet: showing up for duty while carrying private grief.',
      'Women officers broke barriers at Kargil that still shape the forces today.',
      'Resilience is a practice — routines, purpose and community carry you through.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'Called to Kargil' },
      { time: '16:40', seconds: 1000, label: 'Life near the front line' },
      { time: '41:20', seconds: 2480, label: 'Loss, grief & resilience' },
      { time: '1:05:10', seconds: 3910, label: 'Women in uniform today' },
    ],
  },
  {
    id: '1ipJLMDhNj8',
    type: 'podcast',
    title: 'Why Heart Attacks Are Hitting Young Indians & Supplement Myths',
    guest: 'Padma Shri Dr. Mohsin Wali',
    category: 'Health & Wellness',
    duration: '1:29:44',
    badge: 'New',
    track: 'health-science',
    summary:
      'A Padma Shri cardiologist explains why heart attacks are striking Indians in their 20s and 30s, which gym supplements to avoid, and the daily habits that genuinely protect your heart.',
    keyTakeaways: [
      'Stress, poor sleep, smoking and undiagnosed BP are driving early heart disease in India.',
      'Unregulated supplements and steroids carry real cardiac risk — check before you take.',
      'Annual checks for BP, sugar and lipids from your mid-20s can be life-saving.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'Why young hearts are failing' },
      { time: '17:25', seconds: 1045, label: 'Gym culture, steroids & supplements' },
      { time: '43:50', seconds: 2630, label: 'BP, sugar & the silent risks' },
      { time: '1:08:30', seconds: 4110, label: 'Daily habits for a healthy heart' },
    ],
  },
  {
    id: 'xI0ZqMnzsus',
    type: 'podcast',
    title: 'Failure Can Make You Bitter or Better',
    guest: 'Vijay Vikram Singh (Voice of Bigg Boss)',
    category: 'Mindset & Success',
    duration: 'Featured',
    badge: 'Featured',
    track: 'mindset-growth',
    summary:
      'The unmistakable voice of Bigg Boss on years of rejection, the bitterness that almost won, and the choice that turned failure into fuel for a career millions now recognise.',
    keyTakeaways: [
      'Rejection is information, not identity — what you do next decides the story.',
      'A distinctive skill, practised for years, eventually finds its moment.',
      'Gratitude and self-respect keep success from turning into arrogance.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'The voice behind Bigg Boss' },
      { time: '9:30', seconds: 570, label: 'Rejections & the bitter phase' },
      { time: '24:10', seconds: 1450, label: 'Choosing to get better' },
      { time: '38:00', seconds: 2280, label: 'Lessons for creators & artists' },
    ],
  },

  // ── Nidhi Explained — 5-minute briefings ──
  {
    id: 'cRLiP82qkYA',
    type: 'explainer',
    title: 'The One Line That Saved Ajit Doval’s Career — Map Reading Lesson',
    category: 'Mindset & Success',
    duration: '6:50',
    track: 'defense-nation',
    summary:
      'A little-known episode from the early career of India’s National Security Advisor — and the single line of advice that turned a near-mistake into a lifelong lesson in preparation.',
    keyTakeaways: [
      'Preparation is the difference between a setback and a disaster.',
      'Great leaders turn small mistakes into permanent habits.',
      'Ask the obvious question — it is often the one nobody else asks.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'The setup' },
      { time: '1:25', seconds: 85, label: 'The map-reading lesson' },
      { time: '3:40', seconds: 220, label: 'The line that changed everything' },
      { time: '5:35', seconds: 335, label: 'What you can learn' },
    ],
  },
  {
    id: 'TLUvIZWpeS4',
    type: 'explainer',
    title: 'Women’s Reservation Bill & Delimitation: Why South India Is Worried',
    category: 'National Affairs',
    duration: '4:43',
    track: 'politics-culture',
    summary:
      'Why the long-awaited women’s reservation in Parliament is tied to a fresh delimitation of seats — and why southern states fear losing political weight for controlling population growth.',
    keyTakeaways: [
      '33% reservation for women takes effect only after census and delimitation.',
      'Delimitation by population could shift seats from southern to northern states.',
      'The debate is about fairness: rewarding good governance vs. one person, one vote.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'What the bill says' },
      { time: '1:10', seconds: 70, label: 'Why delimitation matters' },
      { time: '2:35', seconds: 155, label: 'South India’s concern' },
      { time: '3:55', seconds: 235, label: 'What happens next' },
    ],
  },
  {
    id: 'u8lq0lkmdjI',
    type: 'explainer',
    title: 'Mukesh Ambani’s ₹8.6 Lakh Crore Wealth Mystery Decoded',
    category: 'Business & Economy',
    duration: '5:30',
    track: 'politics-culture',
    summary:
      'Where does a ₹8.6 lakh crore fortune actually sit? A crisp breakdown of Reliance’s holdings, the bets on Jio, retail and new energy, and what the number really means.',
    keyTakeaways: [
      'Most billionaire wealth is ownership of shares, not cash in the bank.',
      'Jio and Reliance Retail transformed an oil-and-gas giant into a consumer empire.',
      'New energy is the next big bet — and the next big risk.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'The ₹8.6 lakh crore number' },
      { time: '1:20', seconds: 80, label: 'Where the wealth sits' },
      { time: '3:00', seconds: 180, label: 'Jio, retail & new energy' },
      { time: '4:30', seconds: 270, label: 'The real takeaway' },
    ],
  },
  {
    id: 'YMa-pDVpv9A',
    type: 'explainer',
    title: 'Sonia Gandhi’s Untold Story: 7 Revelations About Rajiv Gandhi',
    category: 'National Affairs',
    duration: '5:55',
    track: 'politics-culture',
    summary:
      'Seven lesser-known moments from the life of Sonia and Rajiv Gandhi — from Cambridge to the Prime Minister’s house — told with context, not commentary.',
    keyTakeaways: [
      'A private love story that became part of India’s political history.',
      'Rajiv Gandhi entered politics reluctantly — and it shaped his style.',
      'Context matters: personal history explains many public decisions.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'The untold story' },
      { time: '1:30', seconds: 90, label: 'Cambridge & first meeting' },
      { time: '3:15', seconds: 195, label: 'Seven revelations' },
      { time: '5:00', seconds: 300, label: 'Legacy' },
    ],
  },
  {
    id: 'xvleRHV_lsE',
    type: 'explainer',
    title: 'Science Behind Stories: How Fairy Tales Build Creative Minds',
    category: 'Human Stories & Psychology',
    duration: '3:36',
    track: 'health-science',
    summary:
      'What neuroscience says about bedtime stories — and why fairy tales may be one of the simplest ways to build imagination, empathy and language in children.',
    keyTakeaways: [
      'Stories light up more of the brain than plain facts do.',
      'Fairy tales help children rehearse fear, courage and empathy safely.',
      'Ten minutes of reading aloud a day compounds into vocabulary and creativity.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'Why stories matter' },
      { time: '0:55', seconds: 55, label: 'What science says' },
      { time: '2:05', seconds: 125, label: 'Imagination & the brain' },
      { time: '3:00', seconds: 180, label: 'A note for parents' },
    ],
  },
  {
    id: 'zM6gXN7Enls',
    type: 'explainer',
    title: '5 Life-Changing Tips for Indian Youth (Viral Spotlight)',
    category: 'Mindset & Success',
    duration: '3:00',
    badge: '1.4M+ Viral',
    vertical: true,
    track: 'mindset-growth',
    summary:
      'The briefing that reached 1.4 million viewers: five blunt, practical habits for young Indians who want to build careers, health and character — starting today.',
    keyTakeaways: [
      'Guard your mornings — the first hour sets the tone for the day.',
      'Learn one skill deeply instead of ten skills shallowly.',
      'Your health and your reputation are the two assets you cannot rebuild quickly.',
    ],
    chapters: [
      { time: '0:00', seconds: 0, label: 'Tips 1 & 2' },
      { time: '0:50', seconds: 50, label: 'Tips 3 & 4' },
      { time: '1:45', seconds: 105, label: 'Tip 5' },
      { time: '2:30', seconds: 150, label: 'The bottom line' },
    ],
  },
]

export const findEpisode = (id: string) => episodes.find((e) => e.id === id)

// ── About ────────────────────────────────────────────────────────────────────
export const about = {
  pullQuote: 'Hardwork Has No Alternatives.',
  pullQuoteHindi: 'कड़ी मेहनत का कोई विकल्प नहीं',
  studioCaption: 'The Nidhi Show studio • Noida, India',
  studioSub: 'Where newsroom rigour meets long-form conversation.',
  bio: [
    'For more than twenty years, Nidhi Vasandani has been one of the steady faces of Hindi television news. As a Senior Anchor and Deputy News Editor she has led prime-time bulletins, breaking-news marathons and election nights across TV9 Bharatvarsh, Republic Bharat, ABP News, Zee Business, India News / News X and Sahara Samay.',
    'In February 2026 she stepped away from the studio desk to go fully independent — founding The Nidhi Show, a long-form Hindi and Hinglish podcast, alongside Nidhi Explained, a sharp daily format that decodes the day’s biggest stories in five minutes or less.',
    'The mission is simple: bring the rigour of a newsroom to conversations that finally have room to breathe — and let India hear its generals, doctors, artists and everyday heroes in their own words.',
  ],
  pillars: [
    {
      title: 'Calm Over Chaos',
      body: 'No shouting matches. Just well-researched questions and the patience to let guests answer fully.',
    },
    {
      title: 'Real Human Stories',
      body: 'Kargil veterans, Padma Shri doctors, Bollywood legends — lived experience over talking points.',
    },
    {
      title: 'Nidhi Explained',
      body: 'Daily 5-minute briefings that decode politics, money and science with a newsroom’s clarity.',
    },
  ],
}

// ── Media kit & sponsorship ──────────────────────────────────────────────────
export const audience = [
  { label: 'Pan-India & Diaspora Hindi/Hinglish Reach', value: 86 },
  { label: 'Age 22–48 Working Professionals & Youth', value: 81 },
  { label: 'News-Anchor Trust & High-Retention Viewing', value: 74 },
]

// REPLACE: confirm package names, inclusions and pricing with Nidhi's team
export const sponsorPackages = [
  {
    title: 'Health & Wellness Partner',
    alignment: 'Aligned with Padma Shri Dr. Mohsin Wali',
    icon: 'health' as const,
    budget: '₹3–7 Lakh',
    term: 'per quarter',
    exclusivity: '90-day category exclusivity',
    deliverables: [
      '4 long-form episodes with a 60–90s host-read integration',
      '6 Shorts / Reels cut-downs from health episodes',
      'Pinned comment + description link with UTM tracking',
      'Doctor-led myth-busting segment (brand-safe, fact-checked)',
    ],
  },
  {
    title: 'Finance, EdTech & Career Partner',
    alignment: 'Aligned with Sonu Sharma & 1.4M+ viral youth explainers',
    icon: 'career' as const,
    budget: '₹7–15 Lakh',
    term: 'per quarter',
    exclusivity: '90-day category exclusivity',
    deliverables: [
      '6 mindset & career episodes with host-read integration',
      '2 dedicated Nidhi Explained briefings',
      '8 Shorts / Reels cut-downs + pinned link with UTM',
      'Community post at launch and mid-campaign',
    ],
  },
  {
    title: 'National & Defense Thought Leadership Partner',
    alignment: 'Aligned with Maj. Gen. GD Bakshi, Amb. Deepak Vohra & Kargil veterans',
    icon: 'defense' as const,
    budget: '₹15 Lakh+',
    term: 'per half-year',
    exclusivity: '6-month category exclusivity',
    deliverables: [
      'Title partner on 3 defence & geopolitics specials',
      'Independence Day & Republic Day feature episodes',
      '1 branded long-form panel + 10 Shorts / Reels',
      'Pinned links with UTM + quarterly performance report',
    ],
  },
]
// REPLACE: package budgets, terms and deliverables are indicative proposals — confirm with Nidhi's team.

export const mediaKit = {
  scale: [
    { value: '333K+', label: 'YouTube subscribers' },
    { value: '1.2M+', label: 'Instagram followers' },
    { value: '1.4M+', label: 'Peak video reach' },
    { value: '20+ Yrs', label: 'On-air trust' },
  ],
  brandSafety: [
    'Calm, fact-first journalism free from TV shouting matches',
    '100% host-vetted integrations aligned to episode context',
    'Backed by 20+ years of mainstream newsroom editorial rigor',
    'ASCI-compliant paid-partnership disclosure on every integration',
  ],
  deliverables: [
    'Integrated 60–90s host read in long-form episodes',
    'Dedicated Nidhi Explained briefing (5 min)',
    'YouTube Shorts + Instagram Reels cut-downs',
    'Community post, pinned comment & description links',
    'Quarterly performance report',
  ],
  idealCategories: ['Health & Insurance', 'Fintech & Investing', 'EdTech & Upskilling', 'Defence & Aerospace', 'Consumer Tech', 'Government & PSU Campaigns'],
}

// ── Inquiry ──────────────────────────────────────────────────────────────────
// ── Form delivery & spam protection ───────────────────────────────────────────
// REPLACE: your Formspree form endpoint, e.g. 'https://formspree.io/f/abcdwxyz'
// (Formspree dashboard → your form → Integration). When empty, forms prepare a brief and
// hand off to the visitor's email app / clipboard instead — nothing is ever lost.
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xdezooyv'
// The Briefing Club sign-up reuses the same form by default (tagged "Briefing Club" in the
// subject line). REPLACE with a second Formspree endpoint if you want sign-ups kept apart.
export const NEWSLETTER_ENDPOINT = FORMSPREE_ENDPOINT
// REPLACE: Cloudflare Turnstile SITE key (public — safe to commit). The SECRET key goes only
// in Formspree → form Settings → CAPTCHA → Cloudflare Turnstile. Leave empty to disable.
// For local testing Cloudflare provides '1x00000000000000000000AA' (always passes).
export const TURNSTILE_SITE_KEY = '0x4AAAAAAGhFU4e8C6yjq1Xk'

export const inquiry = {
  headquarters: 'Studio Headquarters — Noida, Uttar Pradesh, India',
  responsePromise: 'We respond to every serious inquiry within 24 hours.',
  budgets: ['₹1–3 Lakh (pilot)', '₹3–7 Lakh (Health & Wellness tier)', '₹7–15 Lakh (Finance, EdTech & Career tier)', '₹15 Lakh+ (Defense Thought Leadership tier)', 'Not sure yet'],
  pressTypes: ['Keynote / Speaking', 'Panel Moderation', 'Press Interview', 'Event Anchoring', 'Other'],
}

// ── Newsletter ───────────────────────────────────────────────────────────────
export const newsletter = {
  title: 'The First-Hour Briefing Club',
  hindi: 'सबसे पहले, सबसे सटीक',
  body: 'Algorithms decide who sees a video. We’d rather you never miss one. Get every new episode and Nidhi Explained briefing in your inbox within the first hour — no spam, ever.',
}

export const navLinks = [
  { label: 'Episodes', href: '#content-hub' },
  { label: 'Nidhi Explained', href: '#content-hub', tab: 'explainer' as const },
  { label: 'For Brands', href: '#media-kit' },
  { label: 'About', href: '#about' },
]
