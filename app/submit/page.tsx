import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BountyForm from '@/components/BountyForm'
import Header from '@/components/Header'

export default async function SubmitPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-bg">
      <Header user={user} />
      <main className="max-w-[640px] mx-auto px-6 py-12">
        <h1
          className="font-display text-accent leading-none mb-2 flicker"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', textShadow: '0 0 30px rgba(245,197,24,0.25)' }}
        >
          POST A BOUNTY
        </h1>
        <p className="text-muted text-xs mb-8">
          Fill in the details. Once posted, bounties cannot be edited or deleted.
        </p>
        <BountyForm />
      </main>
    </div>
  )
}
