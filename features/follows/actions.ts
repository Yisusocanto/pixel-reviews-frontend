"use server"

import { FollowSummary } from "@/features/follows/types"
import { UserCursorPagination } from "@/features/users/types"
import { apiClient } from "@/lib/api/client"

export async function followAction(username: string) {
  return apiClient.put<null>(`/users/${username}/follow`)
}

export async function unfollowAction(username: string) {
  return apiClient.delete<null>(`/users/${username}/follow`)
}

export async function getFollowSummaryAction(username: string) {
  return apiClient.get<FollowSummary>(`/users/${username}/follow-summary`)
}

export async function getUserFollowersAction(
  username: string,
  cursor?: string,
  limit: number = 20
) {
  return apiClient.get<UserCursorPagination>(`/users/${username}/followers`, {
    params: {
      cursor,
      limit,
    },
  })
}

export async function getUserFollowingAction(
  username: string,
  cursor?: string,
  limit: number = 20
) {
  return apiClient.get<UserCursorPagination>(`/users/${username}/following`, {
    params: {
      cursor,
      limit,
    },
  })
}
