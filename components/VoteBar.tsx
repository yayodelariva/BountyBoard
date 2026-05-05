'use client'

import { useState, useTransition } from 'react'
import { VoteCounts, VoteType } from '@/lib/types'
import { voteBounty } from '@/lib/actions'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function computeOptimisticCounts(prev: VoteCounts, vote: VoteType): VoteCounts {
  if (prev.userVote === vote) return prev

  const next = { ...prev }
  if (prev.userVote === 'like')    next.likes--
  if (prev.userVote === 'dislike') next.dislikes--
  if (vote === 'like')    next.likes++
  if (vote === 'dislike') next.dislikes++
  next.userVote = vote
  return next
}

function likePercent(counts: VoteCounts): number {
  const total = counts.likes + counts.dislikes
  return total === 0 ? 50 : Math.round((counts.likes / total) * 100)
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ThumbUp() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
      <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
    </svg>
  )
}

function ThumbDown() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" />
      <path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
    </svg>
  )
}

// ─── VoteButton ───────────────────────────────────────────────────────────────

const VOTE_CONFIG: Record<VoteType, { icon: React.ReactNode; activeClasses: string; hoverClasses: string }> = {
  like:    { icon: <ThumbUp />,   activeClasses: 'bg-success border-success text-black',  hoverClasses: 'hover:border-success hover:text-success' },
  dislike: { icon: <ThumbDown />, activeClasses: 'bg-danger border-danger text-white',    hoverClasses: 'hover:border-danger hover:text-danger'   },
}

function VoteButton({ type, count, active, disabled, onClick }: {
  type: VoteType
  count: number
  active: boolean
  disabled: boolean
  onClick: () => void
}) {
  const { icon, activeClasses, hoverClasses } = VOTE_CONFIG[type]
  const stateClasses = active
    ? activeClasses
    : `bg-transparent border-border text-muted ${disabled ? '' : hoverClasses}`

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-1.5 px-2.5 py-1 font-display text-xs tracking-wide
        border transition-colors duration-150 disabled:opacity-60
        ${stateClasses} ${disabled && !active ? 'cursor-default' : 'cursor-pointer'}`}
    >
      {icon}
      <span>{count}</span>
    </button>
  )
}

// ─── VoteBar ──────────────────────────────────────────────────────────────────

export default function VoteBar({ bountyId, initial, isLoggedIn }: {
  bountyId: string
  initial: VoteCounts
  isLoggedIn: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const [counts, setCounts] = useState<VoteCounts>(initial)

  const total   = counts.likes + counts.dislikes
  const percent = likePercent(counts)

  function handleVote(vote: VoteType) {
    const previous = counts
    const next = computeOptimisticCounts(counts, vote)
    if (next === previous) return

    setCounts(next)
    startTransition(async () => {
      try {
        await voteBounty(bountyId, vote)
      } catch {
        setCounts(previous)
      }
    })
  }

  return (
    <div className="mt-3 border-t border-border pt-3">
      <div className="flex items-center gap-2 mb-2">
        <VoteButton type="like"    count={counts.likes}    active={counts.userVote === 'like'}    disabled={!isLoggedIn || isPending} onClick={() => handleVote('like')} />
        <VoteButton type="dislike" count={counts.dislikes} active={counts.userVote === 'dislike'} disabled={!isLoggedIn || isPending} onClick={() => handleVote('dislike')} />
      </div>
      {total > 0 && (
        <div className="flex h-1 w-full overflow-hidden rounded-full bg-border">
          <div className="h-full bg-success transition-all duration-500" style={{ width: `${percent}%` }} />
          <div className="h-full bg-danger transition-all duration-500"  style={{ width: `${100 - percent}%` }} />
        </div>
      )}
    </div>
  )
}
