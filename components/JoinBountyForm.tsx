'use client'

import { useState, useTransition } from 'react'
import { joinBounty } from '@/lib/actions'
import { validateContribution, validateUsername, resolveDisplayName } from '@/lib/validation'
import Toggle from '@/components/Toggle'
import CurrencyInput from '@/components/CurrencyInput'

export default function JoinBountyForm({
  bountyId,
  onSuccess,
}: {
  bountyId: string
  onSuccess: (amount: number, displayUsername: string) => void
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showUsername, setShowUsername] = useState(true)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const form = e.currentTarget
    const data = new FormData(form)
    const amount       = parseFloat(data.get('amount') as string)
    const raw_username = (data.get('display_username') as string ?? '').trim()
    const display_username = resolveDisplayName(showUsername, raw_username)

    const amountError   = validateContribution(amount)
    if (amountError)   return setError(amountError)

    const usernameError = validateUsername(raw_username, showUsername)
    if (usernameError) return setError(usernameError)

    startTransition(async () => {
      try {
        await joinBounty({ bounty_id: bountyId, amount, display_username, show_username: showUsername })
        onSuccess(amount, display_username)
        form.reset()
      } catch (err) {
        setError((err as Error).message || 'Something went wrong.')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 border-t border-border mt-3 pt-3">

      <p className="font-display text-xs text-muted tracking-widest">ADD TO PRIZE POOL</p>

      <CurrencyInput name="amount" placeholder="Amount in USD" size="sm" required />

      <div
        className="flex items-center justify-between cursor-pointer select-none"
        onClick={() => setShowUsername(v => !v)}
      >
        <span className="text-xs text-muted">
          {showUsername ? 'Show my name' : 'Stay anonymous'}
        </span>
        <Toggle on={showUsername} size="sm" />
      </div>

      <div
        className="overflow-hidden transition-all duration-200"
        style={{ maxHeight: showUsername ? '44px' : '0px', opacity: showUsername ? 1 : 0 }}
      >
        <input
          name="display_username"
          placeholder="Your display name..."
          className="w-full bg-bg border border-border text-ink px-2.5 py-2 text-xs font-body transition-colors"
          maxLength={50}
          required={showUsername}
          tabIndex={showUsername ? 0 : -1}
        />
      </div>

      {error && (
        <p className="text-danger text-xs border border-danger bg-danger/10 px-2 py-1.5">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-2 font-display text-sm tracking-widest transition-colors
          bg-accent text-black hover:bg-accent-dim
          disabled:bg-border disabled:text-muted disabled:cursor-not-allowed"
      >
        {isPending ? 'ADDING...' : '+ JOIN BOUNTY'}
      </button>
    </form>
  )
}
