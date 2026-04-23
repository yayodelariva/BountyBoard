export function validateReward(amount: number): string | null {
  if (isNaN(amount) || amount <= 0) return 'Reward must be a positive number.'
  if (amount > 1_000_000) return 'Reward cannot exceed $1,000,000.'
  return null
}

export function validateContribution(amount: number): string | null {
  if (isNaN(amount) || amount <= 0) return 'Enter a valid amount.'
  if (amount > 1_000_000) return 'Amount cannot exceed $1,000,000.'
  return null
}

export function validateUsername(username: string, showUsername: boolean): string | null {
  if (showUsername && !username) return 'Display name is required.'
  return null
}

export function resolveDisplayName(showUsername: boolean, username: string): string {
  return showUsername ? username.trim() : 'ANONYMOUS'
}
