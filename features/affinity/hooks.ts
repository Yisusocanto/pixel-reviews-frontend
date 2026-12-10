import {
  getGameCircleAction,
  getUserAffinityAction,
} from "@/features/affinity/actions"
import { GameCircle, UserAffinity } from "@/features/affinity/types"
import { useQuery } from "@tanstack/react-query"

export const affinityKeys = {
  all: ["affinity"] as const,
  user: (username: string) => ["affinity", "user", username] as const,
  gameCircle: (slug: string) => ["affinity", "gameCircle", slug] as const,
}

export const useUserAffinity = (
  username: string,
  initialData?: UserAffinity,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: affinityKeys.user(username),
    queryFn: () => getUserAffinityAction(username),
    initialData,
    enabled: enabled && Boolean(username),
  })
}

export const useGameCircle = (
  slug: string,
  initialData?: GameCircle,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: affinityKeys.gameCircle(slug),
    queryFn: () => getGameCircleAction(slug),
    initialData,
    enabled: enabled && Boolean(slug),
  })
}
