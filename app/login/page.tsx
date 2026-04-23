import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signInWithTwitch, signInWithGoogle } from '@/lib/actions'
import Link from 'next/link'

export default async function LoginPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/')

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}
    >
      <Link
        href="/"
        style={{
          fontFamily: 'var(--font-bebas), impact, sans-serif',
          fontSize: '2.5rem',
          color: 'var(--accent)',
          textDecoration: 'none',
          letterSpacing: '0.1em',
          marginBottom: '2.5rem',
          textShadow: '0 0 30px rgba(245,197,24,0.3)',
        }}
      >
        BOUNTY<span style={{ color: 'var(--text)' }}>BOARD</span>
      </Link>

      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          padding: '2.5rem',
          width: '100%',
          maxWidth: '380px',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-bebas), impact, sans-serif',
            fontSize: '2rem',
            letterSpacing: '0.1em',
            marginBottom: '0.5rem',
          }}
        >
          SIGN IN
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '2rem' }}>
          Connect with Twitch or YouTube to post bounties. Your identity is kept private unless you choose to show it.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* Twitch */}
          <form action={signInWithTwitch}>
            <button
              type="submit"
              style={{
                width: '100%',
                background: '#9146ff',
                color: '#fff',
                border: 'none',
                padding: '0.85rem 1rem',
                fontFamily: 'var(--font-bebas), impact, sans-serif',
                fontSize: '1.1rem',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                transition: 'opacity 0.15s',
              }}
            >
              <TwitchIcon />
              CONTINUE WITH TWITCH
            </button>
          </form>

          {/* YouTube / Google */}
          <form action={signInWithGoogle}>
            <button
              type="submit"
              style={{
                width: '100%',
                background: '#ff0000',
                color: '#fff',
                border: 'none',
                padding: '0.85rem 1rem',
                fontFamily: 'var(--font-bebas), impact, sans-serif',
                fontSize: '1.1rem',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                transition: 'opacity 0.15s',
              }}
            >
              <YouTubeIcon />
              CONTINUE WITH YOUTUBE
            </button>
          </form>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.68rem', marginTop: '1.5rem', lineHeight: 1.5 }}>
          By signing in you agree that bounty claims are handled off-platform. BountyBoard does not process payments.
        </p>
      </div>
    </div>
  )
}

function TwitchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
    </svg>
  )
}

function YouTubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" />
    </svg>
  )
}
