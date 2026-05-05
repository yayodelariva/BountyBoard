import { createClient } from '@/lib/supabase/server'
import { Bounty, Contribution, Vote, VoteCounts } from '@/lib/types'
import Header from '@/components/Header'
import BountyCard from '@/components/BountyCard'
import EmptyState from '@/components/EmptyState'

export const revalidate = 0

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isAdmin = false
  if (user) {
    const { data } = await supabase.from('admins').select('user_id').eq('user_id', user.id).single()
    isAdmin = !!data
  }

  const [
    { data: bounties },
    { data: contributions },
    { data: votes },
  ] = await Promise.all([
    supabase.from('bounties').select('*').order('completed', { ascending: true }).order('created_at', { ascending: false }),
    supabase.from('bounty_contributions').select('*').order('created_at', { ascending: true }),
    supabase.from('bounty_votes').select('*'),
  ])

  // Group contributions by bounty_id
  const contributionsByBounty = (contributions ?? []).reduce<Record<string, Contribution[]>>((acc, c) => {
    if (!acc[c.bounty_id]) acc[c.bounty_id] = []
    acc[c.bounty_id].push(c)
    return acc
  }, {})

  // Compute vote counts per bounty
  const votesByBounty = (votes ?? []).reduce<Record<string, VoteCounts>>((acc, v: Vote) => {
    if (!acc[v.bounty_id]) acc[v.bounty_id] = { likes: 0, dislikes: 0, userVote: null }
    if (v.vote === 'like') acc[v.bounty_id].likes++
    else acc[v.bounty_id].dislikes++
    if (user && v.user_id === user.id) acc[v.bounty_id].userVote = v.vote
    return acc
  }, {})

  const openCount      = bounties?.filter(b => !b.completed).length ?? 0
  const completedCount = bounties?.filter(b => b.completed).length ?? 0

  return (
    <div className="min-h-screen bg-bg">
      <Header user={user} />
      <main className="max-w-[1100px] mx-auto px-6 py-8">
        <div className="mb-10">
          <h1
            className="flicker font-display text-accent leading-none"
            style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', textShadow: '0 0 40px rgba(245,197,24,0.3)' }}
          >
            ACTIVE BOUNTIES
          </h1>
          <p className="text-muted text-xs mt-2 tracking-widest">
            {openCount} OPEN · {completedCount} COMPLETED
          </p>
        </div>

        {bounties && bounties.length > 0 ? (
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
            {bounties.map((bounty: Bounty, i: number) => (
              <BountyCard
                key={bounty.id}
                bounty={bounty}
                contributions={contributionsByBounty[bounty.id] ?? []}
                voteCounts={votesByBounty[bounty.id] ?? { likes: 0, dislikes: 0, userVote: null }}
                index={i}
                isAdmin={isAdmin}
                isLoggedIn={!!user}
              />
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </main>
    </div>
  )
}
