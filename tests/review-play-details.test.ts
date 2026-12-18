import {
  countActivePlayDetails,
  formatHoursPlayed,
  hasReviewPlayDetails,
  isValidHoursPlayedInput,
  parseHoursPlayedInput,
} from "@/features/reviews/play-details"
import { describe, expect, it } from "vitest"

describe("review play details helpers", () => {
  it("parses hours played input strictly", () => {
    expect(parseHoursPlayedInput(undefined)).toBeNull()
    expect(parseHoursPlayedInput("")).toBeNull()
    expect(parseHoursPlayedInput("   ")).toBeNull()
    expect(parseHoursPlayedInput("0")).toBe(0)
    expect(parseHoursPlayedInput("42")).toBe(42)
    expect(parseHoursPlayedInput(" 120 ")).toBe(120)
    expect(Number.isNaN(parseHoursPlayedInput("12.5"))).toBe(true)
    expect(Number.isNaN(parseHoursPlayedInput("-3"))).toBe(true)
    expect(Number.isNaN(parseHoursPlayedInput("abc"))).toBe(true)
  })

  it("validates hours played bounds", () => {
    expect(isValidHoursPlayedInput(undefined)).toBe(true)
    expect(isValidHoursPlayedInput("")).toBe(true)
    expect(isValidHoursPlayedInput("0")).toBe(true)
    expect(isValidHoursPlayedInput("100000")).toBe(true)
    expect(isValidHoursPlayedInput("100001")).toBe(false)
    expect(isValidHoursPlayedInput("-1")).toBe(false)
    expect(isValidHoursPlayedInput("1.5")).toBe(false)
  })

  it("detects presence of review play details including zero hours", () => {
    expect(hasReviewPlayDetails({})).toBe(false)
    expect(
      hasReviewPlayDetails({
        platform: null,
        hoursPlayed: null,
        completionStatus: null,
        isReplay: false,
      })
    ).toBe(false)
    expect(hasReviewPlayDetails({ hoursPlayed: 0 })).toBe(true)
    expect(hasReviewPlayDetails({ isReplay: true })).toBe(true)
    expect(hasReviewPlayDetails({ completionStatus: "platinum" })).toBe(true)
    expect(
      hasReviewPlayDetails({
        platform: { id: "p1", name: "PS5", slug: "ps5" },
      })
    ).toBe(true)
  })

  it("counts active play details accurately", () => {
    expect(countActivePlayDetails({})).toBe(0)
    expect(
      countActivePlayDetails({
        completionStatus: null,
        platformId: null,
        hoursPlayed: "  ",
        isReplay: false,
      })
    ).toBe(0)
    expect(countActivePlayDetails({ hoursPlayed: 0 })).toBe(1)
    expect(
      countActivePlayDetails({
        completionStatus: "completed",
        platformId: "p1",
        hoursPlayed: "42",
        isReplay: true,
      })
    ).toBe(4)
  })

  it("formats hours played with grouping", () => {
    expect(formatHoursPlayed(0)).toBe("0h")
    expect(formatHoursPlayed(42)).toBe("42h")
    expect(formatHoursPlayed(1250)).toBe("1,250h")
  })
})
