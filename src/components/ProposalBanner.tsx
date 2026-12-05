import { ArrowRight, Sparkles } from 'lucide-react'
import type { Proposal } from '../lib/proposal'

/** Replaces the preview bar when the site is opened from a personalised proposal link. */
export function ProposalBanner({ proposal, onView }: { proposal: Proposal; onView: () => void }) {
  return (
    <div className="relative z-[60] border-b border-gold/30 bg-gradient-to-r from-[#2a0a10] via-obsidian to-[#2a0a10] print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-6">
        <p className="flex min-w-0 items-center gap-2 text-xs text-ink/90 sm:text-sm">
          <Sparkles className="size-4 shrink-0 text-gold" />
          <span className="min-w-0">
            Partnership proposal prepared for{' '}
            <strong className="font-semibold text-gold">{proposal.brand || proposal.category?.label}</strong>
            {proposal.brand && proposal.category && <span className="hidden text-muted sm:inline"> · {proposal.category.label}</span>}
          </span>
        </p>
        <button
          type="button"
          onClick={onView}
          className="-my-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-gold transition hover:text-ink sm:text-sm"
        >
          View your plan <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
