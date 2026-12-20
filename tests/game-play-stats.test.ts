import {
  formatAvgHours,
  getCompletionSummary,
  hasGamePlayStats,
} from "@/features/games/play-stats"
import { GamePlayDetailsStats } from "@/features/games/types"
import { describe, expect, it } from "vitest"

function buildEmptyPlayDetails(): GamePlayDetailsStats {
  return {
    hours: {
      avg: null,
      avgCompleted: null,
      avgPlatinum: null,
      sampleSize: 0,
    },
    completion: {
      total: 0,
      breakdown: [
        { status: "completed", count: 0, percentage: 0 },
        { status: "platinum", count: 0, percentage: 0 },
        { status: "playing", count: 0, percentage: 0 },
        { status: "dropped", count: 0, percentage: 0 },
      ],
    },
    platforms: {
      total: 0,
      breakdown: [],
    },
    replays: {
      count: 0,
      percentage: 0,
    },
  }
}

describe("game play stats helpers", () => {
  it("detects when play details have displayable data", () => {
    expect(hasGamePlayStats(undefined)).toBe(false)
    expect(hasGamePlayStats(null)).toBe(false)
    expect(hasGamePlayStats(buildEmptyPlayDetails())).toBe(false)

    const withHours = buildEmptyPlayDetails()
    withHours.hours.sampleSize = 2
    withHours.hours.avg = 15.5
    expect(hasGamePlayStats(withHours)).toBe(true)

    const withReplays = buildEmptyPlayDetails()
    withReplays.replays.count = 1
    withReplays.replays.percentage = 25
    expect(hasGamePlayStats(withReplays)).toBe(true)
  })

  it("formats average hours cleanly", () => {
    expect(formatAvgHours(20)).toBe("20h")
    expect(formatAvgHours(20.6)).toBe("20.6h")
    expect(formatAvgHours(20.04)).toBe("20h")
    expect(formatAvgHours(1250.5)).toBe("1,250.5h")
  })

  it("computes completion summary combining completed and platinum", () => {
    expect(
      getCompletionSummary(buildEmptyPlayDetails().completion)
    ).toEqual({
      finishedCount: 0,
      finishedPercentage: 0,
      droppedCount: 0,
      droppedPercentage: 0,
    })

    const summary = getCompletionSummary({
      total: 10,
      breakdown: [
        { status: "completed", count: 5, percentage: 50 },
        { status: "platinum", count: 2, percentage: 20 },
        { status: "playing", count: 2, percentage: 20 },
        { status: "dropped", count: 1, percentage: 10 },
      ],
    })
    expect(summary).toEqual({
      finishedCount: 7,
      finishedPercentage: 70,
      droppedCount: 1,
      droppedPercentage: 10,
    })
  })
})
