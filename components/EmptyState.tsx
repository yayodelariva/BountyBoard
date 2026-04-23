import Link from 'next/link'

export default function EmptyState() {
  return (
    <div
      style={{
        border: '1px dashed var(--border)',
        padding: '5rem 2rem',
        textAlign: 'center',
      }}
    >
      <p
        style={{
          fontFamily: 'var(--font-bebas), impact, sans-serif',
          fontSize: '3rem',
          color: 'var(--text-muted)',
          letterSpacing: '0.1em',
          marginBottom: '0.5rem',
        }}
      >
        NO BOUNTIES YET
      </p>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>
        Be the first to post a bounty and challenge the community.
      </p>
      <Link
        href="/submit"
        style={{
          background: 'var(--accent)',
          color: '#000',
          padding: '0.5rem 1.5rem',
          fontFamily: 'var(--font-bebas), impact, sans-serif',
          fontSize: '1.1rem',
          letterSpacing: '0.1em',
          textDecoration: 'none',
        }}
      >
        POST THE FIRST BOUNTY
      </Link>
    </div>
  )
}
