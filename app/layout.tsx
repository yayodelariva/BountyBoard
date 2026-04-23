import type { Metadata } from 'next'
import { Bebas_Neue, Share_Tech_Mono } from 'next/font/google'
import './globals.css'

const bebas = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
})

const shareTech = Share_Tech_Mono({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'BountyBoard — Gaming Bounties',
  description: 'Post and discover gaming bounties. Earn real money completing in-game challenges.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${bebas.variable} ${shareTech.variable}`}>
      <body>{children}</body>
    </html>
  )
}
