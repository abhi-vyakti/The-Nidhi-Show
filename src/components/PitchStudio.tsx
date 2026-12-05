import { ArrowLeft, Check, Copy, Download, ExternalLink, Link2, Mail, Plus, Send, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { brandCategories, discoveryChannels, getBrandCategory, type BrandCategoryKey } from '../data/brandDeals'
import { brand, findEpisode, platformStats, totalFollowers } from '../data/showData'
import { mailtoLink } from '../lib/handoff'
import { cleanBrand, proposalLink } from '../lib/proposal'
import { copyText } from '../lib/scroll'

/**
 * PITCH STUDIO — internal outbound tool for Nidhi's team (open the site with #pitch-studio).
 * Research-backed workflow: pick a small list of genuinely relevant brands, send a short
 * personalised pitch (<300 words) with a proposal link, follow up after 7 days.
 * The pipeline is saved in this browser only (localStorage) — export CSV to back it up.
 */

type Status = 'To pitch' | 'Pitched' | 'In talks' | 'Won' | 'Lost'
const STATUSES: Status[] = ['To pitch', 'Pitched', 'In talks', 'Won', 'Lost']

interface Lead {
  id: string
  brand: string
  contact: string
  cat: BrandCategoryKey
  status: Status
  pitchedOn: string // yyyy-mm-dd or ''
}

const STORE = 'nidhi-pitch-pipeline-v1'
const FOLLOW_UP_DAYS = 7

// Local calendar dates (not UTC — India is +5:30, so toISOString() would shift the day).
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const today = () => ymd(new Date())
const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return ymd(new Date(y, m - 1, d + n))
}

function loadLeads(): Lead[] {
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? (JSON.parse(raw) as Lead[]) : []
  } catch {
    return []
  }
}

function buildPitch(brandName: string, contact: string, catKey: BrandCategoryKey, sender: string) {
  const cat = getBrandCategory(catKey)!
  const ep = cat.proofEpisodes.map(findEpisode).find(Boolean)
  const link = proposalLink(brandName, catKey)
  const name = brandName || 'your brand'
  const hi = contact ? `Hi ${contact},` : 'Hi there,'
  const subject = `${brandName || 'Your brand'} × The Nidhi Show — a ${cat.short.toLowerCase()} idea for Hindi-speaking India`
  const body = [
    hi,
    '',
    `I’m ${brand.host} — 20+ years as a prime-time news anchor (TV9 Bharatvarsh, Republic Bharat, ABP News, Zee News), now host of ${brand.showName}: long-form Hindi/Hinglish conversations about real human stories, with ${totalFollowers} followers across YouTube (${platformStats.youtube}), Instagram (${platformStats.instagram}) and Facebook.`,
    '',
    `Why I thought of ${name}: ${cat.angle}`,
    '',
    `One idea: ${cat.integration}`,
    ...(ep ? ['', `Proof it fits: “${ep.title}”${ep.badge ? ` (${ep.badge})` : ''} — https://www.youtube.com/watch?v=${ep.id}`] : []),
    '',
    `I’ve put together a short proposal page for ${name}: ${link}`,
    '',
    `We keep one partner per category, so I wanted to reach out to ${name} first. Open to a 15-minute call this week?`,
    '',
    'Warm regards,',
    sender,
    `${brand.showName} · ${brand.email}`,
  ].join('\n')

  const followSubject = `Re: ${subject}`
  const followBody = [
    hi,
    '',
    'Bringing this back to the top of your inbox in case it got buried.',
    '',
    `Here’s the proposal page for ${name} again: ${link}`,
    '',
    `If ${cat.short.toLowerCase()} partnerships sit with someone else on your team, could you point me to the right person?`,
    '',
    'Thank you,',
    sender,
  ].join('\n')

  return { subject, body, followSubject, followBody, link, words: body.split(/\s+/).filter(Boolean).length }
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1800)
    return () => clearTimeout(t)
  }, [done])
  return (
    <button
      type="button"
      onClick={async () => setDone(await copyText(text))}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition ${
        done ? 'border-emerald-500/50 text-emerald-300' : 'border-white/15 text-ink hover:border-gold hover:text-gold'
      }`}
    >
      {done ? <Check className="size-4" /> : <Copy className="size-4" />} {done ? 'Copied!' : label}
    </button>
  )
}

const input =
  'min-h-12 w-full min-w-0 rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3 text-base text-ink placeholder:text-white/30 focus:border-gold/60 focus:outline-none sm:text-sm'

export function PitchStudio({ onExit }: { onExit: () => void }) {
  const [brandName, setBrandName] = useState('')
  const [contact, setContact] = useState('')
  const [catKey, setCatKey] = useState<BrandCategoryKey>('health')
  const [sender, setSender] = useState(brand.host)
  const [leads, setLeads] = useState<Lead[]>(loadLeads)

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(leads))
  }, [leads])

  useEffect(() => {
    document.title = 'Pitch Studio — The Nidhi Show'
    window.scrollTo({ top: 0 })
  }, [])

  const cleanName = cleanBrand(brandName)
  const pitch = useMemo(() => buildPitch(cleanName, contact.trim(), catKey, sender.trim() || brand.host), [cleanName, contact, catKey, sender])
  const cat = getBrandCategory(catKey)!
  const now = today()

  const addLead = (status: Status) => {
    if (!cleanName) return
    setLeads((cur) => [
      { id: crypto.randomUUID(), brand: cleanName, contact: contact.trim(), cat: catKey, status, pitchedOn: status === 'Pitched' ? now : '' },
      ...cur.filter((l) => l.brand.toLowerCase() !== cleanName.toLowerCase()),
    ])
  }
  const update = (id: string, patch: Partial<Lead>) => setLeads((cur) => cur.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const remove = (id: string) => setLeads((cur) => cur.filter((l) => l.id !== id))

  const dueCount = leads.filter((l) => l.status === 'Pitched' && l.pitchedOn && addDays(l.pitchedOn, FOLLOW_UP_DAYS) <= now).length

  const exportCsv = () => {
    const rows = [['Brand', 'Contact', 'Category', 'Status', 'Pitched on', 'Follow-up due', 'Proposal link']]
    for (const l of leads) {
      rows.push([
        l.brand,
        l.contact,
        getBrandCategory(l.cat)?.label ?? l.cat,
        l.status,
        l.pitchedOn,
        l.pitchedOn ? addDays(l.pitchedOn, FOLLOW_UP_DAYS) : '',
        proposalLink(l.brand, l.cat),
      ])
    }
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `nidhi-show-pitch-pipeline-${now}.csv` })
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-obsidian text-ink">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Internal · Team only</p>
            <h1 className="font-serif text-xl font-bold sm:text-2xl">Pitch Studio</h1>
          </div>
          <button type="button" onClick={onExit} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-4 text-sm font-semibold hover:border-gold hover:text-gold">
            <ArrowLeft className="size-4" /> Back to site
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Brands rarely find creators by accident: most deals start with a short, personal pitch. Pick 5–10 brands that genuinely fit, send each a
          tailored email with its own proposal link, and follow up after {FOLLOW_UP_DAYS} days.
        </p>

        {/* 1 — Compose */}
        <section className="rounded-3xl border border-white/10 bg-charcoal p-5 sm:p-7">
          <h2 className="font-serif text-2xl font-bold">1 · Who are you pitching?</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="min-w-0">
              <span className="mb-1.5 block text-xs font-semibold text-ink/80">Brand name *</span>
              <input className={input} value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="e.g. Acme Health" />
            </label>
            <label className="min-w-0">
              <span className="mb-1.5 block text-xs font-semibold text-ink/80">Contact first name</span>
              <input className={input} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="e.g. Priya (optional)" />
            </label>
            <label className="min-w-0">
              <span className="mb-1.5 block text-xs font-semibold text-ink/80">Category</span>
              <select className={`${input} appearance-none`} value={catKey} onChange={(e) => setCatKey(e.target.value as BrandCategoryKey)}>
                {brandCategories.map((c) => (
                  <option key={c.key} value={c.key} className="bg-charcoal">
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-0">
              <span className="mb-1.5 block text-xs font-semibold text-ink/80">Signed by</span>
              <input className={input} value={sender} onChange={(e) => setSender(e.target.value)} />
            </label>
          </div>
          <p className="mt-4 text-xs text-muted">
            <span className="font-semibold text-ink/80">Brand types to research for {cat.short}:</span> {cat.prospectTypes.join(' · ')}
          </p>
        </section>

        {/* 2 — Proposal link + pitch */}
        <section className="rounded-3xl border border-white/10 bg-charcoal p-5 sm:p-7">
          <h2 className="font-serif text-2xl font-bold">2 · Their proposal link & pitch</h2>
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-gold/25 bg-gold/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex min-w-0 items-center gap-2 text-sm">
              <Link2 className="size-4 shrink-0 text-gold" />
              <span className="break-all text-ink/90">{pitch.link}</span>
            </p>
            <div className="flex shrink-0 flex-wrap gap-2">
              <CopyButton text={pitch.link} label="Copy link" />
              <a
                href={pitch.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-4 text-sm font-semibold hover:border-gold hover:text-gold"
              >
                <ExternalLink className="size-4" /> Preview
              </a>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {[
              { title: 'First email', subject: pitch.subject, body: pitch.body, note: `${pitch.words} words — under the 300-word sweet spot.` },
              { title: `Follow-up (day ${FOLLOW_UP_DAYS})`, subject: pitch.followSubject, body: pitch.followBody, note: 'Send only if there is no reply.' },
            ].map((m) => (
              <div key={m.title} className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-obsidian/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{m.title}</p>
                <p className="mt-2 text-sm font-semibold text-ink">{m.subject}</p>
                <pre className="mt-3 max-h-80 flex-1 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink/80">{m.body}</pre>
                <p className="mt-2 text-[11px] text-white/45">{m.note}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <CopyButton text={`Subject: ${m.subject}\n\n${m.body}`} label="Copy email" />
                  <a
                    href={mailtoLink(m.subject, m.body, '')}
                    className="inline-flex min-h-11 items-center gap-1.5 liquid-gloss liquid-press rounded-full bg-crimson px-4 text-sm font-semibold text-white hover:bg-crimson-hover"
                  >
                    <Mail className="size-4" /> Open in email app
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!cleanName}
              onClick={() => addLead('Pitched')}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-sm font-semibold text-obsidian transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="size-4" /> Mark as pitched today
            </button>
            <button
              type="button"
              disabled={!cleanName}
              onClick={() => addLead('To pitch')}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-5 text-sm font-semibold hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="size-4" /> Save to pitch later
            </button>
          </div>
        </section>

        {/* 3 — Pipeline */}
        <section className="rounded-3xl border border-white/10 bg-charcoal p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold">3 · Pipeline</h2>
              <p className="mt-1 text-sm text-muted">
                {leads.length} brand{leads.length === 1 ? '' : 's'} · {leads.filter((l) => l.status === 'In talks').length} in talks ·{' '}
                {leads.filter((l) => l.status === 'Won').length} won
                {dueCount > 0 && <span className="font-semibold text-gold"> · {dueCount} follow-up{dueCount === 1 ? '' : 's'} due</span>}
              </p>
            </div>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!leads.length}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-4 text-sm font-semibold hover:border-gold hover:text-gold disabled:opacity-40"
            >
              <Download className="size-4" /> Export CSV
            </button>
          </div>

          {leads.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-muted">
              No brands yet. Compose a pitch above and click “Mark as pitched today”.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10">
              {leads.map((l) => {
                const due = l.pitchedOn ? addDays(l.pitchedOn, FOLLOW_UP_DAYS) : ''
                const overdue = l.status === 'Pitched' && due && due <= now
                return (
                  <li key={l.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        {l.brand}
                        {l.contact && <span className="font-normal text-muted"> · {l.contact}</span>}
                      </p>
                      <p className="text-xs text-muted">
                        {getBrandCategory(l.cat)?.short}
                        {l.pitchedOn && ` · pitched ${l.pitchedOn}`}
                        {l.status === 'Pitched' && due && (
                          <span className={overdue ? 'font-semibold text-gold' : ''}> · follow up {overdue ? 'now' : `on ${due}`}</span>
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <select
                        aria-label={`Status for ${l.brand}`}
                        value={l.status}
                        onChange={(e) => {
                          const status = e.target.value as Status
                          update(l.id, { status, pitchedOn: status === 'Pitched' && !l.pitchedOn ? now : l.pitchedOn })
                        }}
                        className="min-h-11 rounded-full border border-white/15 bg-obsidian px-4 text-sm text-ink"
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          setBrandName(l.brand)
                          setContact(l.contact)
                          setCatKey(l.cat)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                        className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-muted hover:text-ink"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(l.id)}
                        aria-label={`Remove ${l.brand}`}
                        className="grid size-11 place-items-center rounded-full text-muted hover:text-crimson-hover"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
          <p className="mt-3 text-[11px] text-white/45">Saved in this browser only. Export CSV to back it up or share with the team.</p>
        </section>

        {/* 4 — Be findable */}
        <section className="rounded-3xl border border-white/10 bg-charcoal p-5 sm:p-7">
          <h2 className="font-serif text-2xl font-bold">4 · Be where brands search</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {discoveryChannels.map((d) => (
              <li key={d.name} className="flex flex-col rounded-2xl border border-white/10 bg-obsidian/60 p-4">
                <p className="font-semibold text-ink">{d.name}</p>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{d.why}</p>
                {d.href && (
                  <a href={d.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-gold hover:text-ink">
                    Official guide <ExternalLink className="size-3.5" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
