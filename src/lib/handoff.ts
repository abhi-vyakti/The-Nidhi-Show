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
 * POSTs JSON to a Formspree-compatible endpoint. Resolves true on 2xx.
 * Never throws — callers fall back to the email/copy handoff on false.
 */
export async function postForm(endpoint: string, data: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    })
    return res.ok
  } catch {
    return false
  }
}
