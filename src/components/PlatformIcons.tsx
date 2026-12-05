import type { Platform, PlatformKey } from '../data/showData'

type IconProps = { className?: string }

export function YouTubeIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  )
}

export function InstagramIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LinkedInIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

export function SpotifyIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm5.5 17.3a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.55-1.16a.75.75 0 1 1-.33-1.46c4.57-1.04 8.5-.6 11.66 1.34.36.22.47.68.25 1.03Zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.23-1.98-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.79c4.36-1.32 9.78-.68 13.5 1.6.44.27.58.84.31 1.28Zm.13-3.4C15.23 8.33 8.85 8.12 5.16 9.24a1.12 1.12 0 1 1-.65-2.15c4.24-1.29 11.28-1.04 15.73 1.6a1.12 1.12 0 1 1-1.14 1.94Z" />
    </svg>
  )
}

export function ApplePodcastsIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="9.6" r="2.6" fill="currentColor" stroke="none" />
      <path d="M12 13.6c-1.2 0-1.9.6-1.8 1.8l.5 5c.1.9.6 1.4 1.3 1.4s1.2-.5 1.3-1.4l.5-5c.1-1.2-.6-1.8-1.8-1.8Z" fill="currentColor" stroke="none" />
      <path d="M7.4 15.2a6 6 0 1 1 9.2 0" />
      <path d="M5.1 18.4a9.3 9.3 0 1 1 13.8 0" />
    </svg>
  )
}

export function PlatformIcon({ platform, className }: { platform: PlatformKey; className?: string }) {
  switch (platform) {
    case 'youtube':
      return <YouTubeIcon className={className} />
    case 'instagram':
      return <InstagramIcon className={className} />
    case 'linkedin':
      return <LinkedInIcon className={className} />
    case 'spotify':
      return <SpotifyIcon className={className} />
    case 'apple':
      return <ApplePodcastsIcon className={className} />
  }
}

/**
 * A platform pill. Verified channels are real links; unverified ones render as a
 * non-interactive "Coming Soon" pill so we never send people to a generic homepage.
 */
export function PlatformPill({ platform, className = '' }: { platform: Platform; className?: string }) {
  const base = `inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium ${className}`
  if (platform.verified) {
    return (
      <a
        href={platform.url}
        target="_blank"
        rel="noreferrer"
        className={`${base} border-white/10 bg-white/[0.03] text-muted transition hover:border-white/25 hover:text-ink`}
      >
        <PlatformIcon platform={platform.key} className="size-3.5" />
        {platform.label}
      </a>
    )
  }
  return (
    <span
      aria-disabled="true"
      title={`${platform.label} — coming soon`}
      className={`${base} cursor-default border-dashed border-white/10 text-white/35`}
    >
      <PlatformIcon platform={platform.key} className="size-3.5" />
      {platform.label}
      <span className="rounded-full bg-white/5 px-1.5 py-px text-[9px] font-semibold uppercase tracking-wider text-white/40">Coming Soon</span>
    </span>
  )
}
