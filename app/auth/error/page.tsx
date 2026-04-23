import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-8">
      <h1 className="font-display text-5xl text-danger tracking-widest mb-4">AUTH FAILED</h1>
      <p className="text-muted text-sm mb-8">Something went wrong during sign in. Please try again.</p>
      <Link
        href="/login"
        className="bg-accent text-black px-6 py-2 font-display text-lg tracking-widest hover:bg-accent-dim transition-colors"
      >
        TRY AGAIN
      </Link>
    </div>
  )
}
