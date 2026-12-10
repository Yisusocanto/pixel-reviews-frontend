import { Game } from "@/features/games/types"
import { User } from "@/features/users/types"

export type ModerationStatus =
  "pending" | "approved" | "needs_review" | "rejected"

export interface ModerationInfo {
  status: ModerationStatus
  reason?: string | null
  canAppeal: boolean
}

export interface ReviewAuthor extends User {
  followsYou?: boolean
  following?: boolean
}

export interface Review {
  id: string
  gameId: string
  userId: string
  title: string
  content: string
  updatedAt: Date
  createdAt: Date
  score: number
  containsSpoilers: boolean
  likesCount: number
  likedByUser: boolean
  previewLikers?: User[]
  commentsCount: number
  moderation?: ModerationInfo | null

  game?: Game
  user?: ReviewAuthor
}

export interface ReviewPagination {
  items: Review[]
  total: number
  totalPages: number
  page: number
}

export interface CreateReview {
  score: number
  title?: string
  content?: string
  gameId: string
  containsSpoilers: boolean
}

export interface UpdateReviewData {
  score?: number
  title?: string | null
  content?: string | null
  containsSpoilers?: boolean
}
