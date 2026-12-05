/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE NIDHI SHOW — single source of truth for every editable piece of content.
 *  Search for "REPLACE" to find values that should be confirmed or swapped
 *  before going live (links, show notes, chapter timestamps, packages).
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── Types ────────────────────────────────────────────────────────────────────
export type ContentType = 'podcast' | 'explainer'

export type TrackId = 'faith-spirit' | 'untold-stories' | 'truth-power' | 'mind-money'

export type Category =
  | 'Faith & Spirituality'
  | 'Culture & Cinema'
  | 'Human Stories & Psychology'
  | 'Crime & Justice'
  | 'National Affairs'
  | 'Defense & Geopolitics'
  | 'Business & Economy'
  | 'Health & Wellness'
  | 'Mindset & Success'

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
  /** Social-proof badge. Only standout numbers/labels; low counts dilute the 3M+ headline. */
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

export type PlatformKey = 'youtube' | 'instagram' | 'facebook' | 'facebook-profile' | 'linkedin' | 'spotify' | 'apple'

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
/**
 * "Subscribe on YouTube" link. Opens her channel with YouTube's own "Confirm channel subscription"
 * box, so a signed-in viewer subscribes in one tap. YouTube never lets a site subscribe someone
 * without that tap. Built on the channel ID, so it survives a change of @handle.
 */
export const youtubeSubscribeUrl = 'https://www.youtube.com/channel/UCrmCyT6TRdHycw8-TgkeY_Q?sub_confirmation=1'

export const brand = {
  showName: 'The Nidhi Show',
  wordmark: 'THE NIDHI SHOW',
  host: 'Nidhi Vasandani',
  hostRole: 'Founder & Managing Director',
  location: 'Noida, India',
  // The collaboration address Nidhi publishes on her verified Facebook page (audited 5 Dec 2026).
  email: 'collab.nidhivasandani@gmail.com',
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
  // Both Facebook accounts are linked from the YouTube channel's About page and carry Meta's verified badge.
  { key: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61579383205818', handle: 'The Nidhi Vasandani', verified: true },
  { key: 'facebook-profile', label: 'Facebook Profile', url: 'https://www.facebook.com/nidhi.vasandani.3', handle: 'Nidhi Vasandani', verified: true },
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
// Audited 5 Dec 2026: YouTube 337K · Instagram 1,228,047 · Facebook page 793,988 · Facebook profile 641,347
// (+ 45.5K on the @nidhipositives motivation account) → 3M+ followers in total.
export const platformStats: Partial<Record<PlatformKey, string>> = {
  youtube: '337K+',
  instagram: '1.2M+',
  facebook: '793K+',
  'facebook-profile': '641K+',
}
export const totalFollowers = '3M+'
/** The full podcast playlist on YouTube (123 episodes at the 5 Dec 2026 audit). */
export const podcastPlaylist = {
  url: 'https://www.youtube.com/playlist?list=PLH_fAH_d0lvYEcpK30muuYp9qjDi6W3O5',
  count: '120+',
}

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
  // TV gives a guest a soundbite; the show gives them the whole conversation. Most episodes
  // run 60–110 minutes (audited Dec 2026), so "an hour" is the honest, conservative claim.
  headlineA: 'TV news gave them',
  headlineStrike: '30 seconds.', // struck through as the visitor scrolls
  headlineB: 'Nidhi gives them an hour.',
  hindiTagline: 'पूरी बात, इत्मीनान से', // "The whole story, without the rush"
  subheadline:
    'For twenty years Nidhi Vasandani anchored the news on TV9 Bharatvarsh, Republic Bharat, ABP News and Zee News. Now she sits down with Shankaracharyas, Bollywood legends, investigators and people you have never heard of, and lets them finish.',
  primaryCta: 'Watch a Full Episode',
  secondaryCta: 'Work with Nidhi',
  portraitPill: '3M+ followers · Noida', // YouTube + Instagram + both Facebook accounts
  // Portrait card + primary button. Her channel has no intro or trailer, so this is the best-watched
  // podcast with an entirely positive tone. The channel's #1 (In8BIRxJEyQ) is deliberately kept out
  // of the hero, the story and the brand pitch: the guest's tone is confrontational.
  featuredEpisodeId: '1wQVKUFgA2Y',
  featuredLabel: 'Start here · 164K+ views',
}

// ── Authority ────────────────────────────────────────────────────────────────
// Career per Nidhi's verified Facebook profile (TV9 Bharatvarsh Deputy Editor/Anchor, Republic Bharat,
// ABP News, Zee News English, India News & NewsX) plus Sahara Samay from the original brief.
export const networks = ['TV9 BHARATVARSH', 'REPUBLIC BHARAT', 'ABP NEWS', 'ZEE NEWS', 'INDIA NEWS', 'NEWSX', 'SAHARA SAMAY']

export const networkBadges = ['TV9 Bharatvarsh', 'Republic Bharat', 'ABP News', 'Zee News', 'India News / NewsX', 'Sahara Samay']

export const metrics = [
  { value: '3M+', label: 'Followers Across Platforms' },
  { value: '137M+', label: 'YouTube Views' },
  { value: '2,600+', label: 'Videos Published' },
  { value: '20+ Yrs', label: 'Broadcast Journalism Legacy' },
]

// Real guests from the podcast playlist (audited Dec 2026), shown in the trust strip.
export const featuredGuests = [
  'Anita Advani',
  'Shankaracharya Avimukteshwaranand',
  'Sudha Chandran',
  'Dr. Subramanian Swamy',
  'Sameer Wankhede',
  'Aniruddhacharya Ji',
  'Somy Ali',
  'Saina Nehwal',
  'Anup Jalota',
  'Suresh Oberoi',
  'Padma Shri Dr. Mohsin Wali',
  'Maj. Gen. GD Bakshi',
  'Gajendra Chauhan',
  'Adil Hussain',
  'Babul Supriyo',
  'Abhijeet Bhattacharya',
  'Irom Sharmila',
  'Vindu Dara Singh',
  'Sonu Sharma',
]

// ── The story (pinned scroll section) ─────────────────────────────────────────
// Told as an edit timeline. The airtime bars above it compare a 30-second TV soundbite
// with an hour on the show. Every fact is from the Dec 2026 audit.
export const story = {
  startSeconds: 30,
  endSeconds: 3600, // one hour
  chapters: [
    {
      label: 'The newsroom',
      kicker: 'Two decades on air',
      title: 'Twenty years of 30-second answers.',
      body: 'Deputy Editor and prime-time anchor at TV9 Bharatvarsh. Before that Republic Bharat, ABP News, Zee News, India News and NewsX. Breaking news, election nights, and debates where nobody got to finish a sentence.',
      stat: '20+',
      statLabel: 'years on national TV',
    },
    {
      label: 'The walk-out',
      kicker: '2026',
      title: 'Then she left the studio desk.',
      body: 'Nidhi went independent and built a show around the one thing TV never had time for: the whole answer. Hindi and Hinglish, no panel, no shouting, no clock.',
      stat: '120+',
      statLabel: 'long-form episodes so far',
    },
    {
      label: 'The hour',
      kicker: 'No clock on the conversation',
      title: 'An hour, and nobody gets cut off.',
      body: 'Sudha Chandran on dancing after losing a leg. Sonu Sharma on his father’s debt. A Kargil veteran on what the war cost. Most conversations run past an hour, and every guest gets to finish.',
      stat: '1 hr+',
      statLabel: 'most conversations',
    },
    {
      label: 'The audience',
      kicker: 'YouTube · Instagram · Facebook',
      title: 'Three million people pulled up a chair.',
      body: '137 million YouTube views, 1.2 million on Instagram, 1.4 million across two Facebook accounts. People who would rather hear the whole story.',
      stat: '3M+',
      statLabel: 'followers across platforms',
    },
  ],
}

// ── Binge tracks ─────────────────────────────────────────────────────────────
// `cover`: the episode whose thumbnail fronts the track card. Chosen for tone, not just views.
export const bingeTracks: { id: TrackId; title: string; hindi: string; description: string; cover: string }[] = [
  {
    id: 'faith-spirit',
    cover: 'xoDz4jQ_24U',
    title: 'Faith & Spirituality',
    hindi: 'आस्था और अध्यात्म',
    description: 'Shankaracharyas, saints and astrologers on Sanatan, belief and the questions people ask in private. The show’s most-watched conversations live here.',
  },
  {
    id: 'untold-stories',
    cover: '8EzlrHjDiw8',
    title: 'Untold Stories',
    hindi: 'अनकही कहानियां',
    description: 'Bollywood legends, the Voice of Bigg Boss and everyday fighters on the struggles, emotions and comebacks behind the fame.',
  },
  {
    id: 'truth-power',
    cover: 'DaYf3EW77l8',
    title: 'Truth & Power',
    hindi: 'सच और सत्ता',
    description: 'Investigators, lawyers, economists and generals on the cases, policies and conflicts behind the headlines.',
  },
  {
    id: 'mind-money',
    cover: '1ipJLMDhNj8',
    title: 'Health & Wealth',
    hindi: 'सेहत और पैसा',
    description: 'A Padma Shri cardiologist on what your body needs, a cyber-crime investigator on keeping your money safe, a motivator on building a career, and briefings that decode your money.',
  },
]

export const categories: ('All' | Category)[] = [
  'All',
  'Faith & Spirituality',
  'Culture & Cinema',
  'Human Stories & Psychology',
  'Crime & Justice',
  'National Affairs',
  'Defense & Geopolitics',
  'Business & Economy',
  'Health & Wellness',
  'Mindset & Success',
]

// ── Episodes ─────────────────────────────────────────────────────────────────
// Audited against the live channel on 5 Dec 2026: view counts, durations and chapter
// timestamps come from each video's public page (chapters are Nidhi's own, translated).
// Episodes without published chapters keep an empty list, so nothing is invented.
// REPLACE: refresh the view-count badges whenever the numbers grow.
export const episodes: Episode[] = [
  // ── Newest upload (5 Dec 2026), shown first. Move it into view order once it has a week of views. ──
  {
    id: '99CZ6ARY20M',
    type: 'podcast',
    title: 'Rajesh Khanna’s Wife? Anita Advani Makes Her Case',
    guest: 'Anita Advani',
    category: 'Culture & Cinema',
    duration: '1:29:40',
    badge: 'New · 5 Dec',
    track: 'untold-stories',
    summary:
      'Anita Advani says she was in a relationship with Rajesh Khanna in the last years of his life. Nidhi puts the hard questions to her: why she sought the status of his wife when Dimple Kapadia was married to him, why the Supreme Court reportedly called her petition “luxury litigation”, and why she turned down a settlement with the Khanna family.',
    keyTakeaways: [
      'Her account of the relationship, and why she went to court over it.',
      'The settlement she says she refused, and the mangalsutra and sindoor controversy.',
      'Whether she holds recordings of Kaka that have never been made public.',
    ],
    chapters: [],
  },
  // ── The Nidhi Show — flagship podcasts (ordered by views) ──
  {
    id: 'In8BIRxJEyQ',
    type: 'podcast',
    title: 'Shankaracharya Unfiltered: CM Yogi, Gau Raksha, Gyanvapi & Sanatan',
    guest: 'Shankaracharya Avimukteshwaranand Saraswati',
    category: 'Faith & Spirituality',
    duration: '1:16:19',
    badge: '549K+ Views',
    track: 'faith-spirit',
    summary:
      'The Shankaracharya of Jyotish Peeth, one of the four mathas founded by Adi Shankaracharya, in the show’s most-watched conversation: his rift with CM Yogi Adityanath, the cow-protection demand, Gyanvapi and Kashi, whether Sanatan is in danger, and a rare look at his personal life.',
    keyTakeaways: [
      'Where his disagreement with CM Yogi Adityanath began, and the deadline he set.',
      'Why he wants the cow declared “Rashtra Mata”, and what he says that would change.',
      'Faith and power: how far a government should control the saints, and the reverse.',
    ],
    chapters: [
      { time: '4:00', seconds: 240, label: 'What is the problem with Yogi?' },
      { time: '8:36', seconds: 516, label: 'The cow-protection issue' },
      { time: '25:58', seconds: 1558, label: 'Balancing faith and power' },
      { time: '33:50', seconds: 2030, label: 'On the Gyanvapi case' },
      { time: '40:11', seconds: 2411, label: 'Is Sanatan in danger?' },
      { time: '43:25', seconds: 2605, label: 'His personal life' },
      { time: '52:50', seconds: 3170, label: 'Rapid fire' },
      { time: '1:14:59', seconds: 4499, label: '30 seconds with PM Modi' },
    ],
  },
  {
    id: 'ZlHT3vs8j20',
    type: 'podcast',
    title: 'Disha Salian Case: The Family’s Lawyer Makes a Fresh Legal Claim',
    guest: 'Adv. Nilesh Ojha',
    category: 'Crime & Justice',
    duration: '41:44',
    badge: '318K+ Views',
    track: 'truth-power',
    summary:
      'Advocate Nilesh Ojha, who represents Disha Salian’s family, walks through the latest developments in the case and the legal claims he says he will now pursue in court.',
    keyTakeaways: [
      'Where the case stands today, according to the family’s counsel.',
      'The new legal claims the family’s lawyer is making, in his own words.',
      'Why the case still draws national attention years later.',
    ],
    chapters: [],
  },
  {
    id: 'I08awmUnCYc',
    type: 'podcast',
    title: 'Somy Ali Breaks Her Silence: Bollywood, Salman Khan & Her Fight for Survivors',
    guest: 'Somy Ali',
    category: 'Culture & Cinema',
    duration: '1:29:42',
    badge: '238K+ Views',
    track: 'untold-stories',
    summary:
      'From a teenage dream of marrying Salman Khan to founding No More Tears, Somy Ali speaks candidly about her childhood trauma, why she believes Bollywood shut her out, and her work helping survivors of abuse.',
    keyTakeaways: [
      'How a childhood dream brought her to Mumbai, and what the industry was like up close.',
      'Speaking about abuse is still hard for women, in India and abroad.',
      'Turning personal pain into a mission: the story behind her NGO, No More Tears.',
    ],
    chapters: [
      { time: '5:26', seconds: 326, label: 'Childhood and a dream of Salman Khan' },
      { time: '13:20', seconds: 800, label: 'Arriving in India and the ‘Buland’ days' },
      { time: '17:30', seconds: 1050, label: 'Childhood trauma' },
      { time: '27:13', seconds: 1633, label: 'Why speak up now?' },
      { time: '33:36', seconds: 2016, label: 'Why she moved to America' },
      { time: '35:17', seconds: 2117, label: 'Could she ever forgive him?' },
    ],
  },
  {
    id: 'wt6A2_uzFYc',
    type: 'podcast',
    title: '‘Pookie Baba’ Unfiltered: Aniruddhacharya Ji’s Most Candid Interview',
    guest: 'Aniruddhacharya Ji Maharaj',
    category: 'Faith & Spirituality',
    duration: '49:35',
    badge: '185K+ Views',
    track: 'faith-spirit',
    summary:
      'The preacher whose clips reach crores of people every day on anger, politics and Akhilesh Yadav, the memes, the criticism that he is against women, and the years he spent cleaning trucks before the fame.',
    keyTakeaways: [
      'Why he chose dharma over politics, at least for now.',
      'His answer to the charge that his views are against women.',
      'The humble beginnings, cleaning trucks, behind the viral ‘Pookie Baba’.',
    ],
    chapters: [
      { time: '3:57', seconds: 237, label: 'Does he ever get angry?' },
      { time: '7:31', seconds: 451, label: 'Religion or politics?' },
      { time: '9:19', seconds: 559, label: 'Why ‘Pookie Baba’? And Bollywood' },
      { time: '12:18', seconds: 738, label: 'When he used to clean trucks' },
      { time: '15:35', seconds: 935, label: 'Is he against women?' },
      { time: '21:50', seconds: 1310, label: 'On Modi, Yogi, Jaya Kishori and more' },
      { time: '33:13', seconds: 1993, label: 'Saying no to Bigg Boss, then going' },
    ],
  },
  {
    id: '1wQVKUFgA2Y',
    type: 'podcast',
    title: 'Motivation Won’t Make You Successful, Your Intention Will!',
    guest: 'Sonu Sharma',
    category: 'Mindset & Success',
    duration: '1:10:35',
    badge: '164K+ Views',
    track: 'mind-money',
    summary:
      'One of India’s best-known motivational speakers on his childhood, his father’s debt and the direct-selling years, and why discipline and clear intention, not hype, are what keep you going on the hard days.',
    keyTakeaways: [
      'Everyone works hard; intention and discipline decide who actually succeeds.',
      'A family crisis, his father’s debt, became the turning point of his career.',
      'Practical advice: convincing people at work, and what to do with your first ₹10,000.',
    ],
    chapters: [
      { time: '4:58', seconds: 298, label: 'Everyone works hard. Why don’t all succeed?' },
      { time: '9:14', seconds: 554, label: 'Why discipline matters' },
      { time: '13:56', seconds: 836, label: 'His father’s debt: the turning point' },
      { time: '26:10', seconds: 1570, label: 'The direct-selling years' },
      { time: '29:51', seconds: 1791, label: 'How to convince anyone at work' },
      { time: '33:43', seconds: 2023, label: 'What to do with just ₹10,000' },
    ],
  },
  {
    id: 'xoDz4jQ_24U',
    type: 'podcast',
    title: 'Navratri Special: The Shakti Within, Love, Life & 2027 Predictions',
    guest: 'Dr. Y. Rakhi',
    category: 'Faith & Spirituality',
    duration: '1:08:18',
    badge: '109K+ Views',
    track: 'faith-spirit',
    summary:
      'Astrologer Dr. Y. Rakhi on the meaning of Shakti, what Ma Durga’s ride signals this Navratri, the nine days and their colours, whether ‘nazar’ is real, and her predictions for the road to 2027.',
    keyTakeaways: [
      'Navratri as a chance to recognise your own inner strength, not only a ritual.',
      'The nine days explained: colours, offerings and what each one signifies.',
      'Belief and effort go together: the hard work behind every “miracle”.',
    ],
    chapters: [
      { time: '7:56', seconds: 476, label: 'What is Shakti?' },
      { time: '10:44', seconds: 644, label: 'Ma Durga’s ride: what it signals' },
      { time: '17:33', seconds: 1053, label: 'Predictions for the UP election' },
      { time: '20:15', seconds: 1215, label: 'Navratri day by day: colours & meaning' },
      { time: '34:04', seconds: 2044, label: 'Is ‘nazar’ real?' },
      { time: '37:08', seconds: 2228, label: 'The hard work behind success' },
    ],
  },
  {
    id: 'IVDtCAAQKwc',
    type: 'podcast',
    title: 'Why ‘Maine Pyar Kiya’s Babuji Left Bollywood: 90s vs Modern Cinema',
    guest: 'Rajiv Verma',
    category: 'Culture & Cinema',
    duration: '1:57:35',
    badge: '79K+ Views',
    track: 'untold-stories',
    summary:
      'Recorded in Bhopal: the actor who played Salman Khan’s iconic father in Maine Pyar Kiya on why he walked away from films, what OTT and AI are doing to cinema, and whether stars or stories matter more today.',
    keyTakeaways: [
      'Why stardom felt bigger in the 90s, and when he decided to step away.',
      'OTT changed what gets made; family and emotion are harder to find on screen.',
      'Content beats star power, if film-makers are willing to back it.',
    ],
    chapters: [
      { time: '4:41', seconds: 281, label: 'Bollywood then vs now' },
      { time: '9:19', seconds: 559, label: 'When he decided to quit films' },
      { time: '12:48', seconds: 768, label: 'What OTT did to the industry' },
      { time: '18:30', seconds: 1110, label: 'Stars or content?' },
      { time: '20:06', seconds: 1206, label: 'AI in cinema: good or bad?' },
      { time: '23:02', seconds: 1382, label: 'His favourite role' },
    ],
  },
  {
    id: 'DaYf3EW77l8',
    type: 'podcast',
    title: 'Is India’s GDP Really 7.8%? Dr. Subramanian Swamy on Modi, E20 & China',
    guest: 'Dr. Subramanian Swamy',
    category: 'Business & Economy',
    duration: '1:32:04',
    badge: '71K+ Views',
    track: 'truth-power',
    summary:
      'The economist and veteran politician questions India’s headline GDP figure, and takes on BJP’s rise, India’s stand at the G20, and how the country should deal with America, China and Russia.',
    keyTakeaways: [
      'Why he disputes the official growth number, and what he thinks it really is.',
      'A strategy for India between the US, China and Russia.',
      'His blunt one-line verdicts on India’s best-known political figures.',
    ],
    chapters: [
      { time: '9:38', seconds: 578, label: 'Why he entered politics' },
      { time: '19:35', seconds: 1175, label: 'How the BJP became so dominant' },
      { time: '30:05', seconds: 1805, label: 'India’s stand at the G20' },
      { time: '36:00', seconds: 2160, label: 'Dealing with America, China & Russia' },
      { time: '42:33', seconds: 2553, label: 'One-sentence segment' },
      { time: '52:11', seconds: 3131, label: 'His criticism of PM Modi' },
    ],
  },
  {
    id: 'meFAc24akiU',
    type: 'podcast',
    title: 'Sameer Wankhede Breaks His Silence: Aryan Khan, Disha Salian & SSR',
    guest: 'Sameer Wankhede (IRS, former NCB Zonal Director)',
    category: 'Crime & Justice',
    duration: '1:50:53',
    badge: '52K+ Views',
    track: 'truth-power',
    summary:
      'The officer at the centre of some of India’s most-watched investigations, in a rare long conversation: the road to UPSC, life as a trained sharpshooter, his first postings, his family, and the cases that made headlines.',
    keyTakeaways: [
      'The making of an officer: Army dreams, UPSC and early postings.',
      'The personal cost of high-profile cases, on him and his family.',
      'His side of the Aryan Khan, Disha Salian and Sushant Singh Rajput stories.',
    ],
    chapters: [
      { time: '5:51', seconds: 351, label: 'Did he want to join the Army?' },
      { time: '12:15', seconds: 735, label: 'Why UPSC' },
      { time: '14:30', seconds: 870, label: 'A trained sharpshooter' },
      { time: '19:50', seconds: 1190, label: 'His first posting' },
      { time: '26:33', seconds: 1593, label: 'Love, marriage and Kranti' },
      { time: '35:10', seconds: 2110, label: 'The many transfers' },
    ],
  },
  {
    id: '8EzlrHjDiw8',
    type: 'podcast',
    title: 'She Lost a Leg, Not Her Dream: Sudha Chandran’s Story',
    guest: 'Sudha Chandran',
    category: 'Human Stories & Psychology',
    duration: '1:21:03',
    track: 'untold-stories',
    summary:
      'A road accident in 1981 took the classical dancer’s right leg. With the Jaipur Foot she learned to walk, then dance, again, a journey that became the film Mayuri. An emotional conversation about courage and never giving up.',
    keyTakeaways: [
      'Discipline learned from a strict guru carried her through the hardest years.',
      'Asking “why me?” is human; what you do next defines you.',
      'The doctor behind her Jaipur Foot, and the comeback that inspired a film.',
    ],
    chapters: [
      { time: '4:44', seconds: 284, label: 'Choosing to become a dancer' },
      { time: '9:26', seconds: 566, label: 'First performance at age eight' },
      { time: '20:26', seconds: 1226, label: 'Playing herself in Mayuri' },
      { time: '26:18', seconds: 1578, label: 'The accident' },
      { time: '30:45', seconds: 1845, label: 'How she stays strong' },
      { time: '34:08', seconds: 2048, label: 'The Jaipur Foot story' },
    ],
  },
  {
    id: '6xFtLQJild0',
    type: 'podcast',
    title: 'The Voice of Bigg Boss: Depression, Rejection & the Comeback',
    guest: 'Vijay Vikram Singh',
    category: 'Human Stories & Psychology',
    duration: '1:15:48',
    track: 'untold-stories',
    summary:
      'The voice heard in every Indian home on Bigg Boss, on years of failure, depression and feeling like a loser, and how he rebuilt himself into one of television’s most recognised voices.',
    keyTakeaways: [
      'Rejection is information, not identity; what you do next decides the story.',
      '“Strength comes from stumbling, not from eating almonds.”',
      'Why young people should talk about pain, to parents or a professional.',
    ],
    chapters: [
      { time: '6:34', seconds: 394, label: 'The voice is a living instrument' },
      { time: '8:30', seconds: 510, label: 'Climbing out of depression' },
      { time: '14:00', seconds: 840, label: 'When he saw himself as a loser' },
      { time: '18:17', seconds: 1097, label: 'Rising after rejection' },
      { time: '44:33', seconds: 2673, label: 'Strength comes from stumbling' },
      { time: '51:05', seconds: 3065, label: 'Careers in voice modulation' },
    ],
  },
  {
    id: '1ipJLMDhNj8',
    type: 'podcast',
    title: 'Why Heart Attacks Are Hitting Young Indians & Supplement Myths',
    guest: 'Padma Shri Dr. Mohsin Wali',
    category: 'Health & Wellness',
    duration: '1:29:44',
    track: 'mind-money',
    summary:
      'A Padma Shri cardiologist who has treated three Presidents of India explains why heart attacks are striking the young, why normal BP and cholesterol don’t guarantee safety, and what to eat, test and avoid.',
    keyTakeaways: [
      'Heart attack and cardiac arrest are different, and both are reaching younger people.',
      'Normal BP and cholesterol don’t rule out risk; know your family history.',
      'Most people can get enough protein from an Indian thali, without supplements.',
    ],
    chapters: [
      { time: '5:14', seconds: 314, label: 'Why disease is arriving earlier' },
      { time: '13:14', seconds: 794, label: 'Heart attacks in the young' },
      { time: '16:41', seconds: 1001, label: 'Protein from an Indian thali' },
      { time: '21:33', seconds: 1293, label: 'Do you really need supplements?' },
      { time: '31:44', seconds: 1904, label: 'Heart attack with normal BP?' },
      { time: '39:04', seconds: 2344, label: 'Energy drinks & your heart' },
    ],
  },
  {
    id: '71uuw8rTwLc',
    type: 'podcast',
    title: '800+ Cyber Fraud Cases Solved: Dark Web, Deepfakes & UPI Scams',
    guest: 'Ankur Chandrakant',
    category: 'Crime & Justice',
    duration: '1:02:24',
    track: 'mind-money',
    summary:
      'A cyber-security expert who has helped solve 800+ fraud cases on how hackers actually work, the scams to watch for (UPI, QR codes, deepfake voices, “digital arrest”), and the habits that keep your money and family safe.',
    keyTakeaways: [
      'Most fraud starts with something you click, share or install.',
      '“Digital arrest” and deepfake voice calls are scams; no agency works that way.',
      'Simple safety habits for parents, students and anyone using UPI.',
    ],
    chapters: [
      { time: '6:14', seconds: 374, label: 'Where most fraud happens' },
      { time: '8:55', seconds: 535, label: 'How the hacker world works' },
      { time: '22:50', seconds: 1370, label: 'Public Wi-Fi risks' },
      { time: '27:15', seconds: 1635, label: 'Keeping children safe online' },
      { time: '33:29', seconds: 2009, label: '‘Digital arrest’ scams' },
      { time: '35:21', seconds: 2121, label: 'How to avoid cyber fraud' },
    ],
  },
  {
    id: 'fed547_nFss',
    type: 'podcast',
    title: 'Naravane’s Book, Operation Sindoor & the Pakistan Ceasefire',
    guest: 'Maj. Gen. GD Bakshi (Retd.)',
    category: 'Defense & Geopolitics',
    duration: '1:27:40',
    track: 'truth-power',
    hasMaxresThumb: false, // maxresdefault.jpg returns a placeholder for this video → starts at sddefault
    summary:
      'One of India’s most outspoken military voices on the key revelations in former Army Chief Gen. Naravane’s book, what Operation Sindoor achieved, and what the ceasefire with Pakistan really means.',
    keyTakeaways: [
      'What Operation Sindoor signalled about India’s new deterrence posture.',
      'The revelations in Gen. Naravane’s book, and why they matter.',
      'Reading the ceasefire: what changed, and what didn’t.',
    ],
    chapters: [],
  },
  {
    id: 'v3MGb2niBXY',
    type: 'podcast',
    title: 'Iran–Israel Conflict: Is World War 3 Coming?',
    guest: 'Amb. Deepak Vohra',
    category: 'Defense & Geopolitics',
    duration: '39:37',
    track: 'truth-power',
    summary:
      'A former Indian ambassador who served in six countries separates signal from noise on the Iran–Israel escalation: the proxies, the oil routes, the great-power stakes, and what it all means for India.',
    keyTakeaways: [
      'Why this conflict is fought through proxies and shipping lanes as much as on the front line.',
      'The real triggers that could turn a regional war into a global one.',
      'India’s balancing act: energy security, diaspora safety and strategic autonomy.',
    ],
    chapters: [],
  },
  {
    id: 'T0nQLFdFMkM',
    type: 'podcast',
    title: 'Kargil War Hero: Ultimate Story of Sacrifice & Courage',
    guest: 'Capt. Yashika Hatwal Tyagi',
    category: 'Defense & Geopolitics',
    duration: '1:23:18',
    track: 'untold-stories',
    summary:
      'One of the women officers who served during the Kargil War on duty, loss and resilience, being underestimated as a woman in uniform, and what courage looks like long after the war ends.',
    keyTakeaways: [
      'Courage is often quiet: showing up for duty while carrying private grief.',
      '“Naam, Namak, Nishan”: why the Army changes your DNA.',
      'Life will test you; routine and purpose carry you through.',
    ],
    chapters: [
      { time: '5:40', seconds: 340, label: 'Women and empowerment in the forces' },
      { time: '17:01', seconds: 1021, label: 'Who inspired her' },
      { time: '25:54', seconds: 1554, label: 'Naam, Namak, Nishan' },
      { time: '30:13', seconds: 1813, label: 'The low phase of her life' },
      { time: '37:53', seconds: 2273, label: 'How the Army changes your DNA' },
      { time: '39:44', seconds: 2384, label: 'A young cancer patient in Srinagar' },
    ],
  },

  // ── Nidhi Explained: 5-minute briefings (ordered by views) ──
  {
    id: 'MsNG_ekooMI',
    type: 'explainer',
    title: 'After Covid, El Niño? JP Morgan’s Global Crisis Warning & What It Means for India',
    category: 'National Affairs',
    duration: '5:39',
    badge: '711K+ Views',
    track: 'truth-power',
    summary:
      'Could the world face a food crisis by 2027? How a strong El Niño, heatwaves and fertiliser shortages could hit harvests and prices, and what JP Morgan’s warning means for India’s kitchens and farmers.',
    keyTakeaways: [
      'El Niño weakens monsoons, and India’s food prices feel it first.',
      'Fertiliser and supply-chain shocks make a bad season worse.',
      'What to watch: rainfall, food inflation and government stock levels.',
    ],
    chapters: [],
  },
  {
    id: 'ZFt61A1DVZY',
    type: 'explainer',
    title: 'Policybazaar, SBI Life Shares Fall: What IRDAI’s New Rules Mean for Your Health Policy',
    category: 'Business & Economy',
    duration: '6:13',
    badge: '548K+ Views',
    track: 'mind-money',
    summary:
      'Insurance stocks crashed after IRDAI’s draft guidelines. Why investors panicked, and why the same rules could be good news for ordinary policyholders.',
    keyTakeaways: [
      'Why Policybazaar, HDFC Life, ICICI Pru and Max Financial shares fell.',
      'What the draft rules change for people who hold a health policy.',
      'A market sell-off and a customer win can be the same story.',
    ],
    chapters: [],
  },
  {
    id: 'ulpzRUqsGHY',
    type: 'explainer',
    title: 'Dollar Down, Rupee Up, Gold ₹50,000 Cheaper: The Real Story',
    category: 'Business & Economy',
    duration: '7:39',
    badge: '130K+ Views',
    track: 'mind-money',
    summary:
      'The dollar has slipped from ₹96.65 to ₹92.45 and gold is nearly ₹50,000 off its high. What is driving the rupee’s comeback, and what it means for your savings.',
    keyTakeaways: [
      'The forces behind the rupee’s surprise recovery.',
      'Why gold prices fell so sharply from this year’s peak.',
      'What it means for imports, travel and household savings.',
    ],
    chapters: [],
  },
  {
    id: '_9O_DigmVwQ',
    type: 'explainer',
    title: 'Why PM Modi Keeps Going to Seychelles: India’s Big Game Against China',
    category: 'Defense & Geopolitics',
    duration: '4:17',
    badge: '118K+ Views',
    track: 'truth-power',
    summary:
      'Why does India give so much attention to a country of about one lakh people? How tiny Seychelles became a key piece in India’s answer to China’s “String of Pearls” in the Indian Ocean.',
    keyTakeaways: [
      'Location is power: Seychelles sits on vital Indian Ocean shipping lanes.',
      'How India is countering China’s “String of Pearls”.',
      'Small nations, big strategic stakes.',
    ],
    chapters: [],
  },
  {
    id: 'JdkKmkTa5IQ',
    type: 'explainer',
    title: 'How Dinesh Karthik Beat Betrayal, Depression & Age for the Biggest Comeback',
    category: 'Mindset & Success',
    duration: '4:37',
    badge: '116K+ Views',
    track: 'untold-stories',
    summary:
      'When everyone thought his career was over, Dinesh Karthik came back from depression and personal betrayal to wear the India jersey again at 37. The first episode of Nidhi’s Bounce Back series.',
    keyTakeaways: [
      'A comeback starts long before anyone is watching.',
      'Personal setbacks don’t have to end a career.',
      'Age is a number when the work is real.',
    ],
    chapters: [],
  },
  {
    id: '0c13JWZHzb0',
    type: 'explainer',
    title: 'Japan’s Population Drop: A Big Warning for India’s Gen Z',
    category: 'National Affairs',
    duration: '6:39',
    badge: '83K+ Views',
    track: 'truth-power',
    summary:
      'Japan’s population has fallen below 120 million for the first time in four decades. What an ageing workforce and closing schools mean, and the lesson for India, home to the world’s largest Gen Z population.',
    keyTakeaways: [
      'Why Japan’s young people are avoiding marriage and children.',
      'An ageing society strains jobs, pensions and growth.',
      'India’s demographic dividend has a deadline.',
    ],
    chapters: [],
  },
  {
    id: 'zM6gXN7Enls',
    type: 'explainer',
    title: '5 Life-Changing Tips for Indian Youth (Viral Short)',
    category: 'Mindset & Success',
    duration: '2:59',
    badge: '1.4M+ Views',
    vertical: true,
    track: 'mind-money',
    summary:
      'The Short that reached 1.4 million viewers: five practical tips for young Indians on self-growth, college life and the habits that shape a career.',
    keyTakeaways: [
      'Small daily habits compound faster than big resolutions.',
      'Invest in one skill deeply before chasing ten.',
      'Your health and your reputation take the longest to rebuild.',
    ],
    chapters: [],
  },
]

export const findEpisode = (id: string) => episodes.find((e) => e.id === id)

// ── About ────────────────────────────────────────────────────────────────────
export const about = {
  // Nidhi's own line, from her Instagram and Facebook bios.
  pullQuote: 'Human before everything else.',
  pullQuoteHindi: 'इंसान पहले, बाकी सब बाद में',
  bio: [
    'Originally from Bhopal, Nidhi Vasandani has spent more than twenty years as one of the steady faces of Hindi television news. As a Deputy News Editor and Senior Anchor she has led prime-time bulletins, breaking-news marathons and election nights across TV9 Bharatvarsh, Republic Bharat, ABP News, Zee News, India News / NewsX and Sahara Samay.',
    'In 2026 she stepped away from the studio desk to go fully independent, founding The Nidhi Show: a long-form Hindi and Hinglish podcast about real human stories, struggles and emotions, now more than 120 episodes in. Alongside it, Nidhi Explained decodes the day’s biggest stories in five minutes or less.',
    'Shankaracharyas and Bollywood legends, Padma Shri doctors and Kargil veterans, investigators and people who have simply lived through a lot: each gets the time to tell the story in their own words, in the language they think in.',
  ],
}

// The fork at the end of the story: where brands and guests go next.
export const workWith = [
  {
    key: 'brands' as const,
    label: 'For brands',
    title: 'Put your brand inside the hour.',
    body: 'A TV ad gets 30 seconds of someone reaching for the remote. Here your message is read by the anchor people chose to spend an hour with.',
    cta: 'See the reach and packages',
  },
  {
    key: 'guests' as const,
    label: 'For guests',
    title: 'Tell your story without the clock.',
    body: 'No panel and no soundbite. Guests get the time to finish their answers, in Hindi or Hinglish.',
    cta: 'How guest pitches work',
  },
]

// ── Guests ───────────────────────────────────────────────────────────────────
export const guestsPage = {
  title: 'On TV you got 30 seconds. Here you get to finish.',
  intro:
    'Publicists, PR teams and people with a story worth an hour: tell us who the guest is, why now, and where to see their work. Every pitch is read by a person on Nidhi’s team.',
  expect: [
    {
      title: 'Time to finish',
      body: 'Most conversations run past an hour. Nobody cuts in for a break or a panel.',
    },
    {
      title: 'Your language',
      body: 'Speak in Hindi or Hinglish, whichever you think in.',
    },
    {
      title: 'The person, not the headline',
      body: 'Nidhi asks who you are and how you got here, not only about the story you were part of.',
    },
    {
      title: 'Reach after the episode',
      body: 'The full episode goes out on her YouTube channel, and clips reach her 3M+ followers on Instagram and Facebook.',
    },
  ],
}

// ── Viral Shorts ─────────────────────────────────────────────────────────────
// Top Shorts by views at the 5 Dec 2026 audit (21 Shorts have passed 1M views). Shown to brands
// as proof of reach; each links to the public Short so the number can be checked.
export const viralShortsSummary = { over1M: '20+', peak: '7M+' }
export const viralShorts: { id: string; title: string; views: string }[] = [
  { id: 'GyQb825D34s', title: 'Two lessons from Vijay’s ₹600-crore moment', views: '7M' },
  { id: 'tTviHPOOnuA', title: '“Running a home isn’t a job?” The Supreme Court replies', views: '4.5M' },
  { id: 'aow0DwIZ_uM', title: 'When good people are hurt, something changes', views: '4.4M' },
  { id: 'rViDsHJnIOE', title: 'Money, knowledge or connections: what matters most?', views: '4.1M' },
  { id: '_cJBZH0Gw94', title: 'She lost her hearing and still made history', views: '3.8M' },
  { id: 'wFDc7_utgyI', title: '10 habits that make you mentally strong', views: '2.8M' },
  { id: 'YwXvB32uZMU', title: 'Why Anant Ambani paid a ₹9-crore medical bill', views: '2.8M' },
  { id: 'fa5tkeuMOq4', title: 'An 80-year-old father’s first flight', views: '1M' },
]

// ── Media kit & sponsorship ──────────────────────────────────────────────────
// Only facts that can be checked on the public channels (audited Dec 2026), no estimated percentages.
export const audience = [
  { label: 'Language', value: 'Hindi & Hinglish' },
  { label: 'What they watch most', value: 'Faith & spirituality, untold Bollywood stories, money explainers' },
  { label: 'Where they follow', value: '2.6M+ on Instagram & Facebook, 337K on YouTube' },
  { label: 'How long they stay', value: 'Most podcasts run 60–110 minutes' },
]

// REPLACE: confirm package names, inclusions and pricing with Nidhi's team
export const sponsorPackages = [
  {
    title: 'Health & Wellness Partner',
    forBrands: 'For hospitals, diagnostics, insurers and wellness brands.',
    /** The episode the card shows: the kind of conversation the read runs in. */
    episodeId: '1ipJLMDhNj8',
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
    forBrands: 'For fintech, investing apps, EdTech and upskilling.',
    episodeId: '1wQVKUFgA2Y',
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
    title: 'Defence & Nation-building Partner',
    forBrands: 'For PSUs, defence and aerospace makers, and public campaigns.',
    episodeId: 'fed547_nFss',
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
    { value: '3M+', label: 'Followers, YouTube + Instagram + Facebook' },
    { value: '137M+', label: 'Lifetime YouTube views' },
    { value: '7M+', label: 'Views on a single Short' },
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
  idealCategories: ['Devotional & Astrology Apps', 'Ayurveda & Wellness', 'Health & Insurance', 'Fintech & Investing', 'EdTech & Upskilling', 'OTT & Entertainment', 'Consumer Tech', 'Government & PSU Campaigns'],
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
  headquarters: 'Noida, Uttar Pradesh, India',
  responsePromise: 'We respond to every serious inquiry within 24 hours.',
  budgets: ['₹1–3 Lakh (pilot)', '₹3–7 Lakh (Health & Wellness tier)', '₹7–15 Lakh (Finance, EdTech & Career tier)', '₹15 Lakh+ (Defence & Nation-building tier)', 'Not sure yet'],
  pressTypes: ['Keynote / Speaking', 'Panel Moderation', 'Press Interview', 'Event Anchoring', 'Other'],
}

// ── Newsletter ───────────────────────────────────────────────────────────────
export const newsletter = {
  title: 'New episodes, by email',
  hindi: 'नया एपिसोड, सीधे आपके इनबॉक्स में',
  body: 'One short email when a new episode or Nidhi Explained goes up. Nothing else, and you can leave any time.',
}

export const navLinks = [
  { label: 'Episodes', href: '#content-hub' },
  { label: 'Nidhi Explained', href: '#content-hub', tab: 'explainer' as const },
  { label: 'About', href: '#about' },
  { label: 'For Brands', href: '#brand-fit' },
  { label: 'Be a Guest', href: '#guests' },
]
