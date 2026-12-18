import { Game } from "@/features/games/types"
import { Platform } from "@/features/platforms/types"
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

export type CompletionStatus = "completed" | "playing" | "dropped" | "platinum"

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
  isReplay?: boolean
  hoursPlayed?: number | null
  completionStatus?: CompletionStatus | null
  platformId?: string | null

  game?: Game
  user?: ReviewAuthor
  platform?: Platform | null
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
  isReplay?: boolean
  hoursPlayed?: number | null
  completionStatus?: CompletionStatus | null
  platformId?: string | null
}

export interface UpdateReviewData {
  score?: number
  title?: string | null
  content?: string | null
  containsSpoilers?: boolean
  isReplay?: boolean
  hoursPlayed?: number | null
  completionStatus?: CompletionStatus | null
  platformId?: string | null
}
