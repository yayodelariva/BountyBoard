'use client'

import { User } from '@supabase/supabase-js'
import Link from 'next/link'
import { signOut } from '@/lib/actions'

export default function Header({ user }: { user: User | null }) {
  return (
    <header
      style={{
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '0 1.5rem',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span
            style={{
              fontFamily: 'var(--font-bebas), impact, sans-serif',
              fontSize: '1.8rem',
              color: 'var(--accent)',
              letterSpacing: '0.1em',
              textShadow: '0 0 20px rgba(245,197,24,0.4)',
            }}
          >
            BOUNTY<span style={{ color: 'var(--text)' }}>BOARD</span>
          </span>
        </Link>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user ? (
            <>
              <Link
                href="/submit"
                style={{
                  background: 'var(--accent)',
                  color: '#000',
                  padding: '0.4rem 1rem',
                  fontFamily: 'var(--font-bebas), impact, sans-serif',
                  fontSize: '1rem',
                  letterSpacing: '0.1em',
                  textDecoration: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                + POST BOUNTY
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                    padding: '0.4rem 0.8rem',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  SIGN OUT
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              style={{
                background: 'var(--accent)',
                color: '#000',
                padding: '0.4rem 1rem',
                fontFamily: 'var(--font-bebas), impact, sans-serif',
                fontSize: '1rem',
                letterSpacing: '0.1em',
                textDecoration: 'none',
              }}
            >
              SIGN IN
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
