"use server"

import { UserCursorPagination } from "@/features/users/types"
import { apiClient } from "@/lib/api/client"

export async function getReviewLikersAction(
  reviewId: string,
  cursor?: string,
  limit: number = 20
) {
  return apiClient.get<UserCursorPagination>(`/reviews/${reviewId}/likes`, {
    params: {
      cursor,
      limit,
    },
  })
}
