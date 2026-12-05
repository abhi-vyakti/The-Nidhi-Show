import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Spam protection for the site's forms:
 *  - Cloudflare Turnstile (privacy-friendly CAPTCHA). The contact form shows the widget
 *    every time (appearance 'always': "Verifying…" then "Success!", with a checkbox only
 *    when Cloudflare is unsure); the newsletter keeps it hidden unless a checkbox is needed.
 *    Formspree verifies the token server-side with your Turnstile secret key.
 *  - A honeypot field (`_gotcha`) that humans never see; anything filled in it is a bot.
 */

type TurnstileOptions = {
  sitekey: string
  theme?: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'flexible' | 'compact'
  appearance?: 'always' | 'execute' | 'interaction-only'
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
  'timeout-callback'?: () => void
  'before-interactive-callback'?: () => void
  'after-interactive-callback'?: () => void
}

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: TurnstileOptions) => string
      remove: (id: string) => void
    }
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let scriptPromise: Promise<void> | null = null

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script')
      s.src = SCRIPT_SRC
      s.async = true
      s.defer = true
      s.onload = () => (window.turnstile ? resolve() : reject(new Error('turnstile missing')))
      s.onerror = () => {
        scriptPromise = null // allow a retry on the next attempt
        reject(new Error('turnstile blocked'))
      }
      document.head.appendChild(s)
    })
  }
  return scriptPromise
}

type Appearance = NonNullable<TurnstileOptions['appearance']>

function TurnstileWidget({
  siteKey,
  appearance,
  onToken,
  onExpire,
  onError,
  onInteractive,
}: {
  siteKey: string
  appearance: Appearance
  onToken: (t: string) => void
  onExpire: () => void
  onError: () => void
  onInteractive: (shown: boolean) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Keep the latest callbacks without re-rendering the widget.
  const cb = useRef({ onToken, onExpire, onError, onInteractive })
  cb.current = { onToken, onExpire, onError, onInteractive }

  useEffect(() => {
    let id: string | null = null
    let cancelled = false
    loadTurnstile()
      .then(() => {
        if (cancelled || !ref.current || !window.turnstile) return
        id = window.turnstile.render(ref.current, {
          sitekey: siteKey,
          theme: 'dark',
          size: 'flexible',
          appearance,
          callback: (t) => cb.current.onToken(t),
          'expired-callback': () => cb.current.onExpire(),
          'timeout-callback': () => cb.current.onExpire(),
          'error-callback': () => cb.current.onError(),
          'before-interactive-callback': () => cb.current.onInteractive(true),
          'after-interactive-callback': () => cb.current.onInteractive(false),
        })
      })
      .catch(() => !cancelled && cb.current.onError())
    return () => {
      cancelled = true
      if (id && window.turnstile) window.turnstile.remove(id)
    }
  }, [siteKey, appearance])

  return <div ref={ref} className={`min-w-0 ${appearance === 'always' ? 'mt-5 min-h-[65px]' : ''}`} />
}

export type ShieldState = 'off' | 'idle' | 'pending' | 'challenge' | 'ready' | 'error'

/**
 * Longest we wait for a token before falling back to the email hand-off. The clock is
 * paused while Cloudflare shows its "Verify you are human" checkbox, so a real visitor
 * is never cut off mid-challenge.
 */
const TOKEN_TIMEOUT_MS = 30_000

/**
 * Lazily arms Turnstile when a visitor first interacts with a form, so the script is only
 * fetched for people who actually start typing. `getToken()` resolves with a fresh token,
 * or null if verification is unavailable (blocked script, network error, timeout).
 */
export function useTurnstile(siteKey: string, appearance: Appearance = 'interaction-only') {
  const enabled = Boolean(siteKey)
  const [armed, setArmed] = useState(false)
  const [state, setState] = useState<ShieldState>(enabled ? 'idle' : 'off')
  const [nonce, setNonce] = useState(0)
  const token = useRef<string | null>(null)
  const failed = useRef(false)
  const challenge = useRef(false)
  const waiters = useRef<((t: string | null) => void)[]>([])

  const settle = (t: string | null) => waiters.current.splice(0).forEach((w) => w(t))

  const arm = useCallback(() => {
    if (!enabled) return
    setArmed(true)
    setState((s) => (s === 'idle' ? 'pending' : s))
  }, [enabled])

  const getToken = useCallback((): Promise<string | null> => {
    if (!enabled) return Promise.resolve(null)
    arm()
    if (token.current) return Promise.resolve(token.current)
    if (failed.current) return Promise.resolve(null)
    return new Promise((resolve) => {
      let timer: ReturnType<typeof setTimeout>
      const tick = () => {
        // Visitor is looking at the checkbox: keep waiting for them.
        if (challenge.current) return (timer = setTimeout(tick, TOKEN_TIMEOUT_MS))
        waiters.current = waiters.current.filter((w) => w !== done)
        resolve(null)
      }
      timer = setTimeout(tick, TOKEN_TIMEOUT_MS)
      const done = (t: string | null) => {
        clearTimeout(timer)
        resolve(t)
      }
      waiters.current.push(done)
    })
  }, [enabled, arm])

  /** Tokens are single-use: call after every submission attempt. */
  const reset = useCallback(() => {
    if (!enabled) return
    token.current = null
    failed.current = false
    challenge.current = false
    setState('pending')
    setNonce((n) => n + 1)
  }, [enabled])

  const widget =
    enabled && armed ? (
      <TurnstileWidget
        key={nonce}
        siteKey={siteKey}
        appearance={appearance}
        onToken={(t) => {
          token.current = t
          failed.current = false
          challenge.current = false
          setState('ready')
          settle(t)
        }}
        onInteractive={(shown) => {
          challenge.current = shown
          if (shown) setState('challenge')
          else if (!token.current) setState('pending')
        }}
        onExpire={() => {
          token.current = null
          setState('pending')
        }}
        onError={() => {
          token.current = null
          failed.current = true
          challenge.current = false
          setState('error')
          settle(null)
        }}
      />
    ) : null

  return { enabled, state, arm, getToken, reset, widget }
}

/**
 * Off-screen honeypot. Real visitors never see or tab into it; naive bots fill every
 * input. Formspree also discards any submission where `_gotcha` has a value.
 */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
      <label>
        Leave this field empty
        <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  )
}

/** True when the honeypot in this form has been filled in (i.e. a bot). */
export function isBot(form: HTMLFormElement) {
  const v = new FormData(form).get('_gotcha')
  return typeof v === 'string' && v.trim() !== ''
}
