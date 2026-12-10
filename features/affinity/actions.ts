"use server"

import { GameCircle, UserAffinity } from "@/features/affinity/types"
import { apiClient } from "@/lib/api/client"

export async function getUserAffinityAction(
  username: string
): Promise<UserAffinity> {
  return apiClient.get<UserAffinity>(`/users/${username}/affinity`)
}

export async function getGameCircleAction(slug: string): Promise<GameCircle> {
  return apiClient.get<GameCircle>(`/games/${slug}/circle`)
}
