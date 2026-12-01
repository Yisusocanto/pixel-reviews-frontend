export interface FollowSummary {
  totalFollowers: number
  totalFollowing: number
  followsYou: boolean
  following: boolean
}

export type FollowListTab = "followers" | "following"
