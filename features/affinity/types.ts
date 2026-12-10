export type AffinityTier =
  | "soulmates"
  | "kindred"
  | "allies"
  | "rivals"
  | "opposites"

export type AgreementLevel = "perfect" | "close" | "clash"

export type CircleComparison = "aligned" | "higher" | "lower"

export interface AffinityUserSummary {
  id: string
  username: string
  profilePhotoUrl?: string | null
}

export interface AffinityGameSummary {
  id: string
  title: string
  slug: string
  imageUrl: string
}

export interface AffinityGenreSummary {
  id: string
  name: string
  slug: string
}

export interface SideBySideGame {
  game: AffinityGameSummary
  viewerScore: number
  targetScore: number
  gap: number
  agreement: AgreementLevel
}

export interface CircleRankingItem {
  user: AffinityUserSummary
  matchPercentage: number
  commonGamesCount: number
  isTarget: boolean
}

export interface CircleRankingSummary {
  targetRank?: number | null
  totalFollowing: number
  rankedFollowingCount: number
  targetIsFollowed: boolean
  items: CircleRankingItem[]
}

export interface UserAffinity {
  targetUser: AffinityUserSummary
  hasEnoughData: boolean
  minCommonGames: number
  commonGamesCount: number
  matchPercentage?: number | null
  tier?: AffinityTier | null
  avgGap?: number | null
  sharedFavoritesCount: number
  sharedFavorites: AffinityGameSummary[]
  sharedGenres: AffinityGenreSummary[]
  sideBySide: SideBySideGame[]
  circleRanking: CircleRankingSummary
}

export interface GameCircleMember {
  user: AffinityUserSummary
  score: number
  reviewId?: string | null
  deltaVsViewer?: number | null
  matchPercentage?: number | null
  commonGamesCount: number
  followsYou: boolean
}

export interface OutsideCircleSuggestion {
  user: AffinityUserSummary
  score: number
  reviewId?: string | null
  matchPercentage: number
  commonGamesCount: number
  followsYou: boolean
}

export interface GameCircle {
  totalFollowing: number
  ratedFollowingCount: number
  circleAvg?: number | null
  communityAvg?: number | null
  circleVsCommunity?: CircleComparison | null
  viewerScore?: number | null
  trustPick?: GameCircleMember | null
  members: GameCircleMember[]
  outsideCircleSuggestion?: OutsideCircleSuggestion | null
}
