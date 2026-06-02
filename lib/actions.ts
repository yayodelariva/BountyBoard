'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { BountyFormData, VoteType } from '@/lib/types'
import { validateReward, validateContribution, validateUsername, validateEligibility, resolveDisplayName } from '@/lib/validation'

// ─── Shared auth helpers ──────────────────────────────────────────────────────

async function requireAuth() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) throw new Error('Not authenticated')
  return { supabase, user }
}

async function requireAdmin() {
  const { supabase, user } = await requireAuth()
  const { data: admin } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .single()
  if (!admin) throw new Error('Not authorized')
  return { supabase, user }
}

// ─── Bounty actions ───────────────────────────────────────────────────────────

export async function submitBounty(formData: BountyFormData) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  const provider = (user.identities?.[0]?.provider ?? 'unknown') as 'twitch' | 'google'

  const eligible_usernames = formData.eligibility === 'specific'
    ? formData.eligible_usernames.map(u => u.trim()).filter(Boolean)
    : []

  const eligibilityError = validateEligibility(formData.eligibility, eligible_usernames)
  if (eligibilityError) throw new Error(eligibilityError)

  const { error } = await supabase.from('bounties').insert({
    game_name:          formData.game_name.trim(),
    description:        formData.description.trim(),
    reward_usd:         formData.reward_usd,
    show_username:      formData.show_username,
    submitter_username: formData.display_username.trim(),
    eligibility:        formData.eligibility,
    eligible_usernames: eligible_usernames,
    user_id:            user.id,
    provider,
    completed:          false,
  })

  if (error) throw new Error('Failed to submit bounty: ' + error.message)

  revalidatePath('/')
  redirect('/')
}

export async function completeBounty(bountyId: string) {
  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('bounties')
    .update({ completed: true })
    .eq('id', bountyId)

  if (error) throw new Error('Failed to complete bounty: ' + error.message)

  revalidatePath('/')
}

export async function deleteBounty(bountyId: string) {
  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('bounties')
    .delete()
    .eq('id', bountyId)

  if (error) throw new Error('Failed to delete bounty: ' + error.message)

  revalidatePath('/')
}

export async function joinBounty(data: {
  bounty_id: string
  amount: number
  display_username: string
  show_username: boolean
}) {
  const { supabase, user } = await requireAuth()

  const amountError = validateContribution(data.amount)
  if (amountError) throw new Error(amountError)

  const usernameError = validateUsername(data.display_username.trim(), data.show_username)
  if (usernameError) throw new Error(usernameError)

  const { error } = await supabase.from('bounty_contributions').insert({
    bounty_id:        data.bounty_id,
    amount:           data.amount,
    display_username: resolveDisplayName(data.show_username, data.display_username),
    show_username:    data.show_username,
    user_id:          user.id,
  })

  if (error) throw new Error('Failed to join bounty: ' + error.message)

  revalidatePath('/')
}

// ─── Auth actions ─────────────────────────────────────────────────────────────

const oauthRedirect = () =>
  `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/auth/callback`

export async function signInWithTwitch() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'twitch',
    options: { redirectTo: oauthRedirect() },
  })
  if (error) throw error
  if (data.url) redirect(data.url)
}

export async function signInWithGoogle() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: oauthRedirect() },
  })
  if (error) throw error
  if (data.url) redirect(data.url)
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/')
  redirect('/')
}

// ─── Vote actions ─────────────────────────────────────────────────────────────

export async function voteBounty(bountyId: string, vote: VoteType) {
  const { supabase, user } = await requireAuth()

  // Upsert — if user already voted on this bounty, replace it
  const { error } = await supabase
    .from('bounty_votes')
    .upsert(
      { bounty_id: bountyId, user_id: user.id, vote },
      { onConflict: 'bounty_id,user_id' }
    )

  if (error) throw new Error('Failed to vote: ' + error.message)

  revalidatePath('/')
}
