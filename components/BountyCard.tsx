'use client'

import { useState, useTransition } from 'react'
import { Bounty, Contribution, VoteCounts } from '@/lib/types'
import { completeBounty, deleteBounty } from '@/lib/actions'
import JoinBountyForm from '@/components/JoinBountyForm'
import VoteBar from '@/components/VoteBar'
import ExpandableText from '@/components/ExpandableText'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function totalPool(base: number, contributions: Contribution[]): number {
  return base + contributions.reduce((sum, c) => sum + c.amount, 0)
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ProviderBadge({ provider }: { provider: 'twitch' | 'google' }) {
  const bg    = provider === 'twitch' ? 'bg-[#9146ff]' : 'bg-[#ff0000]'
  const label = provider === 'twitch' ? 'TWITCH' : 'YOUTUBE'
  return (
    <span className={`${bg} text-white px-1.5 py-px text-[0.55rem] font-bold tracking-wide`}>
      {label}
    </span>
  )
}

function ContributorsList({
  bounty,
  contributions,
}: {
  bounty: Bounty
  contributions: Contribution[]
}) {
  const displayName = bounty.show_username ? bounty.submitter_username : 'ANONYMOUS'
  return (
    <div className="flex flex-col gap-1 mb-4">
      <p className="text-2xs text-muted tracking-widest font-display mb-1">CONTRIBUTORS</p>
      <div className="flex justify-between items-center text-xs text-muted">
        <span className="flex items-center gap-1.5 min-w-0 mr-2">
          <ProviderBadge provider={bounty.provider} />
          <span className="truncate">{displayName}</span>
        </span>
        <span className="font-display text-sm text-accent shrink-0">
          ${bounty.reward_usd.toLocaleString()}
        </span>
      </div>
      {contributions.map(c => (
        <div key={c.id} className="flex justify-between items-center text-xs text-muted">
          <span className="truncate min-w-0 mr-2">↳ {c.display_username}</span>
          <span className="font-display text-sm text-accent shrink-0">+${c.amount.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

function EligibilityChip({ label }: { label: string }) {
  return (
    <span className="bg-surface-2 border border-border text-ink text-2xs font-body px-2 py-0.5 truncate max-w-full">
      {label}
    </span>
  )
}

function EligibilityInfo({ bounty }: { bounty: Bounty }) {
  const { eligibility, eligible_usernames } = bounty

  const labels =
    eligibility === 'yayo' ? ['Yayo']
    : eligibility === 'subs' ? ['Subscribers only']
    : eligible_usernames.length > 0 ? eligible_usernames
    : ['Specific people']

  return (
    <div className="flex flex-col gap-1 mb-4">
      <p className="text-2xs text-muted tracking-widest font-display mb-1">ELIGIBLE</p>
      <div className="flex flex-wrap gap-1.5">
        {labels.map(label => (
          <EligibilityChip key={label} label={label} />
        ))}
      </div>
    </div>
  )
}

function AdminActions({
  done,
  isPending,
  onComplete,
  onDelete,
}: {
  done: boolean
  isPending: boolean
  onComplete: () => void
  onDelete: () => void
}) {
  return (
    <div className="mt-3 flex gap-2">
      {!done && (
        <button
          onClick={onComplete}
          disabled={isPending}
          className="flex-1 bg-transparent border border-success text-success py-1.5
            font-display text-sm tracking-widest transition-colors
            hover:bg-success hover:text-black
            disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'MARKING...' : '✓ MARK COMPLETE'}
        </button>
      )}
      <button
        onClick={onDelete}
        disabled={isPending}
        className={`bg-transparent border border-danger text-danger py-1.5 font-display
          text-sm tracking-widest transition-colors hover:bg-danger hover:text-white
          disabled:opacity-50 disabled:cursor-not-allowed
          ${done ? 'flex-1' : 'px-3'}`}
      >
        {done ? '🗑 DELETE' : '🗑'}
      </button>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function BountyCard({
  bounty,
  voteCounts,
  contributions: initialContributions,
  index,
  isAdmin,
  isLoggedIn,
}: {
  bounty: Bounty
  voteCounts: VoteCounts
  contributions: Contribution[]
  index: number
  isAdmin: boolean
  isLoggedIn: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const [done, setDone]               = useState(bounty.completed)
  const [deleted, setDeleted]         = useState(false)
  const [showJoinForm, setShowJoinForm] = useState(false)
  const [contributions, setContributions] = useState<Contribution[]>(initialContributions)

  const hasContributions = contributions.length > 0
  const pool = totalPool(bounty.reward_usd, contributions)

  function handleComplete() {
    startTransition(async () => {
      await completeBounty(bounty.id)
      setDone(true)
    })
  }

  function handleDelete() {
    if (!confirm('Delete this bounty permanently? This cannot be undone.')) return
    startTransition(async () => {
      await deleteBounty(bounty.id)
      setDeleted(true)
    })
  }

  function handleJoinSuccess(amount: number, displayUsername: string) {
    setContributions(prev => [...prev, {
      id:               crypto.randomUUID(),
      created_at:       new Date().toISOString(),
      bounty_id:        bounty.id,
      amount,
      display_username: displayUsername,
      show_username:    displayUsername !== 'ANONYMOUS',
      user_id:          '',
    }])
    setShowJoinForm(false)
  }

  if (deleted) return null

  return (
    <div
      className={`slide-up relative border border-border p-5 transition-all duration-200
        ${done ? 'bg-surface/50 opacity-60' : 'bg-surface hover:-translate-y-0.5 hover:border-accent'}`}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* Completed stamp */}
      {done && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <span className="font-display text-4xl text-success border-[3px] border-success px-3 py-0.5 tracking-widest opacity-70 -rotate-12">
            COMPLETED
          </span>
        </div>
      )}

      {/* Reward badge */}
      <div className="absolute top-5 right-5 text-right">
        <div className={`font-display text-2xl px-2 py-0.5 tracking-wide transition-colors
          ${done ? 'bg-border text-muted' : 'bg-accent text-black'}`}>
          ${pool.toLocaleString()}
        </div>
        {hasContributions && (
          <p className="text-2xs text-muted mt-1">{contributions.length + 1} contributors</p>
        )}
      </div>

      <h2 className="font-display text-2xl tracking-wide leading-tight pr-20 mb-2">
        {bounty.game_name}
      </h2>

      {hasContributions && (
        <ContributorsList bounty={bounty} contributions={contributions} />
      )}

      <div className="mb-4">
        <ExpandableText text={bounty.description} />
      </div>

      <EligibilityInfo bounty={bounty} />

      {/* Provider badge — only when no contributors list */}
      {!hasContributions && (
        <div className="flex items-center border-t border-border pt-3 mb-1 text-xs text-muted">
          <span className="flex items-center gap-2">
            <ProviderBadge provider={bounty.provider} />
            {bounty.show_username ? bounty.submitter_username : 'ANONYMOUS'}
          </span>
        </div>
      )}

      <VoteBar bountyId={bounty.id} initial={voteCounts} isLoggedIn={isLoggedIn} />

      {isLoggedIn && !done && (
        <button
          onClick={() => setShowJoinForm(v => !v)}
          className="mt-3 w-full bg-transparent border border-border text-ink py-1.5
            font-display text-sm tracking-widest transition-colors
            hover:border-accent hover:text-accent"
        >
          {showJoinForm ? '✕ CANCEL' : '+ ADD TO PRIZE POOL'}
        </button>
      )}

      {!isLoggedIn && !done && (
        <a
          href="/login"
          className="block mt-3 text-center text-xs text-muted border-t border-border pt-3 hover:text-ink transition-colors"
        >
          <span className="text-accent">Sign in</span> to add to the prize pool
        </a>
      )}

      {showJoinForm && (
        <JoinBountyForm bountyId={bounty.id} onSuccess={handleJoinSuccess} />
      )}

      {isAdmin && (
        <AdminActions
          done={done}
          isPending={isPending}
          onComplete={handleComplete}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}
