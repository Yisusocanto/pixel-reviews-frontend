import {
  GameCompletionStats,
  GamePlayDetailsStats,
} from "@/features/games/types"

export function hasGamePlayStats(
  playDetails?: GamePlayDetailsStats | null
): playDetails is GamePlayDetailsStats {
  if (!playDetails) return false
  return (
    playDetails.hours.sampleSize > 0 ||
    playDetails.completion.total > 0 ||
    playDetails.platforms.total > 0 ||
    playDetails.replays.count > 0
  )
}

export function formatAvgHours(hours: number): string {
  const rounded = Math.round(hours * 10) / 10
  const formatted = Number.isInteger(rounded)
    ? rounded.toLocaleString("en-US")
    : rounded.toLocaleString("en-US", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
  return `${formatted}h`
}

export function getCompletionSummary(completion: GameCompletionStats): {
  finishedCount: number
  finishedPercentage: number
  droppedCount: number
  droppedPercentage: number
} {
  if (completion.total <= 0) {
    return {
      finishedCount: 0,
      finishedPercentage: 0,
      droppedCount: 0,
      droppedPercentage: 0,
    }
  }

  const completed =
    completion.breakdown.find((item) => item.status === "completed")?.count ?? 0
  const platinum =
    completion.breakdown.find((item) => item.status === "platinum")?.count ?? 0
  const droppedCount =
    completion.breakdown.find((item) => item.status === "dropped")?.count ?? 0

  const finishedCount = completed + platinum
  const finishedPercentage =
    Math.round((finishedCount / completion.total) * 1000) / 10
  const droppedPercentage =
    Math.round((droppedCount / completion.total) * 1000) / 10

  return {
    finishedCount,
    finishedPercentage,
    droppedCount,
    droppedPercentage,
  }
}
