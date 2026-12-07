import { Statistics } from "@/features/charts/types"
import { apiClient } from "@/lib/api/client"

export async function getStatisticsAction() {
  const res = await apiClient.get<Statistics>("/discover", {
    skipAuth: true,
    next: { revalidate: 900 },
  })
  return res
}
