"use server"

import { CommentsPagination } from "@/features/comments/types"
import { LikeToggle } from "@/features/likes/types"
import {
  CreateReview,
  Review,
  ReviewPagination,
  UpdateReviewData,
} from "@/features/reviews/types"
import { apiClient } from "@/lib/api/client"
import { DEFAULT_FEED_TYPE, FeedType } from "@/types/feed"
import { revalidatePath, updateTag } from "next/cache"

function invalidateGameStats(gameSlug?: string | null) {
  if (gameSlug) {
    updateTag(`game-stats:${gameSlug}`)
    revalidatePath(`/games/${gameSlug}`)
  } else {
    updateTag("game-stats")
    revalidatePath("/games/[slug]", "page")
  }
}

export async function getAllReviewsAction(
  page: number = 1,
  limit: number = 10,
  feed: FeedType = DEFAULT_FEED_TYPE
): Promise<ReviewPagination> {
  const res = await apiClient<ReviewPagination>("/reviews", {
    params: {
      page,
      limit,
      feed: feed === "following" ? feed : undefined,
    },
  })
  return res
}

export async function getReviewByIdAction(reviewId: string): Promise<Review> {
  const res = await apiClient.get<Review>(`/reviews/${reviewId}`)
  return res
}

export async function createReviewAction(data: CreateReview): Promise<Review> {
  const res = await apiClient.post<Review>("/reviews", data)
  invalidateGameStats(res.game?.slug)
  return res
}

export async function updateReviewAction(
  id: string,
  data: UpdateReviewData
): Promise<Review> {
  const res = await apiClient.patch<Review>(`/reviews/${id}`, data)
  invalidateGameStats(res.game?.slug)
  return res
}

export async function getUserGameReviewAction(
  gameId: string
): Promise<Review | null> {
  try {
    const res = await apiClient.get<Review>(`/reviews/user-review/${gameId}`)
    return res
  } catch {
    return null
  }
}

export async function deleteReviewAction(reviewId: string): Promise<Review> {
  const res = await apiClient.delete<Review>(`/reviews/${reviewId}`)
  invalidateGameStats(res.game?.slug)
  return res
}

export async function appealReviewAction(reviewId: string): Promise<Review> {
  const res = await apiClient.post<Review>(`/reviews/${reviewId}/appeal`)
  return res
}

export async function likeToggleAction(reviewId: string): Promise<LikeToggle> {
  const res = await apiClient.post<LikeToggle>(`/reviews/${reviewId}/like`)
  return res
}

export async function getReviewCommentsAction(
  reviewId: string,
  page: number,
  limit: number
) {
  const res = await apiClient.get<CommentsPagination>(
    `/reviews/${reviewId}/comments`,
    {
      params: { page, limit },
    }
  )
  return res
}
