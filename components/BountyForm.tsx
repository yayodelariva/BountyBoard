'use client'

import { useState, useTransition } from 'react'
import { submitBounty } from '@/lib/actions'
import { validateReward, validateUsername, validateEligibility, resolveDisplayName } from '@/lib/validation'
import { Eligibility } from '@/lib/types'
import Toggle from '@/components/Toggle'
import CurrencyInput from '@/components/CurrencyInput'

const ELIGIBILITY_OPTIONS: { value: Eligibility; label: string }[] = [
  { value: 'yayo',     label: 'YAYO' },
  { value: 'subs',     label: 'SUBS ONLY' },
  { value: 'specific', label: 'SPECIFIC PEOPLE' },
]

export default function BountyForm() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showUsername, setShowUsername] = useState(true)
  const [eligibility, setEligibility] = useState<Eligibility>('yayo')
  const [usernames, setUsernames] = useState<string[]>([])
  const [usernameDraft, setUsernameDraft] = useState('')

  function addUsername() {
    const name = usernameDraft.trim()
    if (!name) return
    if (usernames.some(u => u.toLowerCase() === name.toLowerCase())) {
      setUsernameDraft('')
      return
    }
    setUsernames(prev => [...prev, name])
    setUsernameDraft('')
  }

  function removeUsername(name: string) {
    setUsernames(prev => prev.filter(u => u !== name))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const data = new FormData(e.currentTarget)
    const game_name    = (data.get('game_name') as string).trim()
    const description  = (data.get('description') as string).trim()
    const reward_usd   = parseFloat(data.get('reward_usd') as string)
    const raw_username = (data.get('display_username') as string ?? '').trim()
    const display_username = resolveDisplayName(showUsername, raw_username)

    if (!game_name)   return setError('Game name is required.')
    if (!description) return setError('Bounty description is required.')

    const rewardError   = validateReward(reward_usd)
    if (rewardError)   return setError(rewardError)

    const usernameError = validateUsername(raw_username, showUsername)
    if (usernameError) return setError(usernameError)

    const eligible_usernames = eligibility === 'specific' ? usernames : []
    const eligibilityError = validateEligibility(eligibility, eligible_usernames)
    if (eligibilityError) return setError(eligibilityError)

    startTransition(async () => {
      try {
        await submitBounty({ game_name, description, reward_usd, show_username: showUsername, display_username, eligibility, eligible_usernames })
      } catch (err) {
        setError((err as Error).message || 'Something went wrong.')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

      <Field label="GAME NAME *">
        <input
          name="game_name"
          placeholder="e.g. Elden Ring, Minecraft, Valorant..."
          className="w-full bg-surface-2 border border-border text-ink px-3 py-3 text-xs font-body transition-colors"
          maxLength={100}
          required
        />
      </Field>

      <Field label="BOUNTY DESCRIPTION *">
        <textarea
          name="description"
          placeholder="Describe exactly what needs to be accomplished to claim this bounty..."
          className="w-full bg-surface-2 border border-border text-ink px-3 py-3 text-xs font-body transition-colors resize-y min-h-[130px]"
          maxLength={1000}
          required
        />
      </Field>

      <Field label="REWARD AMOUNT (USD) *">
        <CurrencyInput name="reward_usd" size="md" required />
      </Field>

      {/* Eligibility */}
      <div>
        <label className="block font-display text-sm text-muted tracking-widest mb-1.5">
          ELIGIBILITY *
        </label>
        <p className="text-muted text-xs mb-2.5">Choose who can participate in the bounty.</p>

        <div className="grid grid-cols-3 gap-2">
          {ELIGIBILITY_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setEligibility(opt.value)}
              className={`py-3 px-2 font-display text-sm tracking-wide border transition-colors ${
                eligibility === opt.value
                  ? 'bg-accent text-black border-accent'
                  : 'bg-surface-2 text-ink border-border hover:border-accent-dim'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Specific people — username adder, shows when "specific" is chosen */}
        {eligibility === 'specific' && (
          <div className="mt-3 bg-surface border border-border p-4 flex flex-col gap-3">
            <div className="flex gap-2">
              <input
                value={usernameDraft}
                onChange={e => setUsernameDraft(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addUsername()
                  }
                }}
                placeholder="Type a username..."
                className="flex-1 bg-surface-2 border border-border text-ink px-3 py-3 text-xs font-body transition-colors"
                maxLength={50}
              />
              <button
                type="button"
                onClick={addUsername}
                className="px-5 font-display text-sm tracking-widest bg-accent text-black hover:bg-accent-dim transition-colors"
              >
                ADD
              </button>
            </div>

            {usernames.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {usernames.map(name => (
                  <span
                    key={name}
                    className="flex items-center gap-2 bg-surface-2 border border-border text-ink text-xs font-body px-2.5 py-1.5"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={() => removeUsername(name)}
                      className="text-muted hover:text-danger transition-colors leading-none"
                      aria-label={`Remove ${name}`}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Show username toggle */}
      <div
        className="flex items-center justify-between bg-surface border border-border p-4 cursor-pointer select-none"
        onClick={() => setShowUsername(v => !v)}
      >
        <div>
          <p className="font-display text-sm tracking-wide">SHOW MY USERNAME PUBLICLY</p>
          <p className="text-muted text-xs mt-0.5">
            {showUsername ? 'Enter a display name below.' : 'You will appear as ANONYMOUS.'}
          </p>
        </div>
        <Toggle on={showUsername} size="md" />
      </div>

      {/* Display name — slides in when toggle is ON */}
      <div
        className="overflow-hidden transition-all duration-200"
        style={{ maxHeight: showUsername ? '60px' : '0px', opacity: showUsername ? 1 : 0 }}
      >
        <Field label="DISPLAY NAME *">
          <input
            name="display_username"
            placeholder="How you want to appear on the bounty..."
            className="w-full bg-surface-2 border border-border text-ink px-3 py-3 text-xs font-body transition-colors"
            maxLength={50}
            required={showUsername}
            tabIndex={showUsername ? 0 : -1}
          />
        </Field>
      </div>

      {error && <ErrorMessage message={error} />}

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3.5 font-display text-xl tracking-widest transition-colors
          bg-accent text-black hover:bg-accent-dim
          disabled:bg-border disabled:text-muted disabled:cursor-not-allowed"
      >
        {isPending ? 'POSTING...' : 'POST BOUNTY →'}
      </button>

      <p className="text-muted text-[0.68rem] text-center">
        BountyBoard does not process payments. Bounties are posted for informational purposes only.
      </p>
    </form>
  )
}

// ─── Local sub-components ─────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block font-display text-sm text-muted tracking-widest mb-1.5">
        {label}
      </label>
      {children}
    </div>
  )
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="text-danger text-xs border border-danger bg-danger/10 px-3 py-2">
      {message}
    </p>
  )
}
