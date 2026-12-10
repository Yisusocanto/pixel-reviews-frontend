import { describe, expect, it } from "vitest"
import { DEFAULT_FEED_TYPE, parseFeedType } from "@/types/feed"

describe("parseFeedType", () => {
  it("returns following when value is following", () => {
    expect(parseFeedType("following")).toBe("following")
  })

  it("returns community when value is community", () => {
    expect(parseFeedType("community")).toBe("community")
  })

  it("falls back to default feed type for null, undefined, empty, or unknown values", () => {
    expect(parseFeedType(null)).toBe(DEFAULT_FEED_TYPE)
    expect(parseFeedType(undefined)).toBe(DEFAULT_FEED_TYPE)
    expect(parseFeedType("")).toBe(DEFAULT_FEED_TYPE)
    expect(parseFeedType("trending")).toBe(DEFAULT_FEED_TYPE)
  })

  it("normalizes string arrays using the first item", () => {
    expect(parseFeedType(["following", "community"])).toBe("following")
    expect(parseFeedType(["community", "following"])).toBe("community")
    expect(parseFeedType(["unknown"])).toBe(DEFAULT_FEED_TYPE)
    expect(parseFeedType([])).toBe(DEFAULT_FEED_TYPE)
  })
})
