import { brand } from '../data/showData'

/** Builds a mailto: link to the show's inbox with a pre-filled subject and body. */
export function mailtoLink(subject: string, body: string, to = brand.email) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

/** Formats label/value pairs as a plain-text brief that pastes cleanly anywhere. */
export function formatBrief(title: string, rows: [label: string, value: string][]) {
  const lines = rows.filter(([, v]) => v.trim()).map(([l, v]) => (v.includes('\n') ? `${l}:\n${v.trim()}` : `${l}: ${v.trim()}`))
  return [title.toUpperCase(), '—'.repeat(Math.min(title.length, 32)), ...lines, '', `Sent via ${brand.showName} website`].join('\n')
}

/**
 * POSTs a submission to a Formspree endpoint as multipart form data (the format Formspree
 * documents for AJAX + Turnstile). `captchaToken` is sent as `cf-turnstile-response`, which
 * Formspree verifies with your Turnstile secret key. Resolves true on 2xx; never throws, so
 * callers can fall back to the email/copy hand-off on false.
 */
export async function postForm(endpoint: string, data: Record<string, string>, captchaToken?: string | null): Promise<boolean> {
  const body = new FormData()
  for (const [k, v] of Object.entries(data)) body.append(k, v)
  if (captchaToken) body.append('cf-turnstile-response', captchaToken)
  try {
    const res = await fetch(endpoint, { method: 'POST', body, headers: { Accept: 'application/json' } })
    return res.ok
  } catch {
    return false
  }
}
