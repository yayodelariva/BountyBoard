export interface Bounty {
  id: string
  created_at: string
  game_name: string
  description: string
  reward_usd: number
  submitter_username: string
  show_username: boolean
  eligibility: Eligibility
  eligible_usernames: string[]
  user_id: string
  provider: 'twitch' | 'google'
  completed: boolean
}

export type Eligibility = 'yayo' | 'subs' | 'specific'

export interface BountyFormData {
  game_name: string
  description: string
  reward_usd: number
  show_username: boolean
  display_username: string
  eligibility: Eligibility
  eligible_usernames: string[]
}

export interface Contribution {
  id: string
  created_at: string
  bounty_id: string
  amount: number
  display_username: string
  show_username: boolean
  user_id: string
}

export type VoteType = 'like' | 'dislike'

export interface Vote {
  id: string
  created_at: string
  bounty_id: string
  user_id: string
  vote: VoteType
}

export interface VoteCounts {
  likes: number
  dislikes: number
  userVote: VoteType | null
}
