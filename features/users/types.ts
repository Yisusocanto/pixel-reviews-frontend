import { RatingDistributionRow } from "@/components/ui/c-rating-6"

export type UserRole = "user" | "admin"

export interface User {
  id: string
  username: string
  email: string
  role?: UserRole
  bio?: string | null
  profilePhotoUrl?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

export type AuthUser = User

export interface UserUpdate {
  username?: string
  bio?: string
}

export interface UserSearch {
  username: string
  profilePhotoUrl?: string | null
  bio?: string | null
}

export interface UserSearchPagination {
  items: UserSearch[]
  total: number
  totalPages: number
  page: number
}

export interface UserStats {
  totalReviews: number
  totalRatings: number
  ratingDistribution: RatingDistributionRow[]
  totalLikes: number
  avgRating: number
}

export interface SimpleUserWithFollow {
  id: string
  username: string
  profilePhotoUrl?: string | null
  followsYou: boolean
  following: boolean
}

export interface UserCursorPagination {
  users: SimpleUserWithFollow[]
  nextCursor?: string | null
  hasMore: boolean
}
