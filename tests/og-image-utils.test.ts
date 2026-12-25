import {
  buildProfileShareVersion,
  buildRedditShareUrl,
  buildReviewShareVersion,
  buildShareImageEndpoint,
  buildWhatsAppShareUrl,
  buildXShareUrl,
  getOgSafeImageUrl,
  getShareCardDimensions,
  truncateText,
} from "@/lib/og-image-utils"
import { describe, expect, it } from "vitest"

describe("og-image-utils", () => {
  it("converts IGDB webp URLs to OG-compatible jpg URLs with requested preset", () => {
    const raw =
      "https://images.igdb.com/igdb/image/upload/t_thumb/co1nmw.webp"
    expect(getOgSafeImageUrl(raw, "t_cover_big_2x")).toBe(
      "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/co1nmw.jpg"
    )
  })

  it("rejects non-OG-safe webp avatars while keeping png and jpg URLs", () => {
    expect(
      getOgSafeImageUrl("https://cdn.pixelreviews.app/profile/u1.webp")
    ).toBeNull()
    expect(
      getOgSafeImageUrl("https://cdn.pixelreviews.app/profile/u1.png")
    ).toBe("https://cdn.pixelreviews.app/profile/u1.png")
  })

  it("returns expected Story and Post card dimensions", () => {
    expect(getShareCardDimensions("story")).toEqual({
      width: 1080,
      height: 1920,
    })
    expect(getShareCardDimensions("post")).toEqual({
      width: 1080,
      height: 1350,
    })
  })

  it("truncates long strings and builds social share URLs", () => {
    expect(truncateText("  Hello   world   from   Pixel Reviews  ", 15)).toBe(
      "Hello world fr…"
    )
    const xUrl = buildXShareUrl("Great game", "https://www.pixelreviews.app/reviews/1")
    expect(xUrl).toContain("https://x.com/intent/tweet")
    expect(xUrl).toContain("Great+game")
    expect(
      buildRedditShareUrl("Title", "https://www.pixelreviews.app")
    ).toContain("reddit.com/submit")
    expect(
      buildWhatsAppShareUrl("Look", "https://www.pixelreviews.app")
    ).toContain("wa.me")
  })

  it("builds deterministic review share versions that change on edits", () => {
    const base = {
      updatedAt: "2026-12-20T12:00:00.000Z",
      score: 4,
      title: "Great game",
      content: "Loved the combat.",
      containsSpoilers: false,
      user: {
        username: "yisus",
        profilePhotoUrl: "https://cdn.pixelreviews.app/avatars/v1.webp",
      },
    }

    const v1 = buildReviewShareVersion(base)
    expect(v1).toBe(
      buildReviewShareVersion({
        ...base,
        updatedAt: new Date("2026-12-20T12:00:00.000Z"),
      })
    )
    expect(
      buildReviewShareVersion({
        ...base,
        updatedAt: "2026-12-20T12:05:00.000Z",
      })
    ).not.toBe(v1)
    expect(buildReviewShareVersion({ ...base, score: 5 })).not.toBe(v1)
    expect(buildReviewShareVersion({ ...base, title: "Updated" })).not.toBe(v1)
    expect(
      buildReviewShareVersion({ ...base, content: "Edited review." })
    ).not.toBe(v1)
    expect(
      buildReviewShareVersion({ ...base, containsSpoilers: true })
    ).not.toBe(v1)
    expect(
      buildReviewShareVersion({
        ...base,
        user: {
          username: "yisus",
          profilePhotoUrl: "https://cdn.pixelreviews.app/avatars/v2.webp",
        },
      })
    ).not.toBe(v1)
  })

  it("builds deterministic profile share versions that change on updates", () => {
    const base = {
      user: {
        username: "yisus",
        bio: "RPG fan",
        profilePhotoUrl: "https://cdn.pixelreviews.app/avatars/v1.webp",
        updatedAt: "2026-12-20T12:00:00.000Z",
      },
      userStats: {
        totalReviews: 10,
        totalRatings: 20,
        avgRating: 4.2,
      },
      favGames: [{ id: "g1" }, { id: "g2" }, { id: "g3" }, { id: "g4" }],
    }

    const v1 = buildProfileShareVersion(base)
    expect(v1).toBe(buildProfileShareVersion({ ...base }))
    expect(
      buildProfileShareVersion({
        ...base,
        user: { ...base.user, bio: "Action RPG fan" },
      })
    ).not.toBe(v1)
    expect(
      buildProfileShareVersion({
        ...base,
        user: {
          ...base.user,
          profilePhotoUrl: "https://cdn.pixelreviews.app/avatars/v2.webp",
        },
      })
    ).not.toBe(v1)
    expect(
      buildProfileShareVersion({
        ...base,
        userStats: { ...base.userStats, totalReviews: 11 },
      })
    ).not.toBe(v1)
    expect(
      buildProfileShareVersion({
        ...base,
        favGames: [{ id: "g1" }, { id: "g5" }, { id: "g3" }, { id: "g4" }],
      })
    ).not.toBe(v1)
  })

  it("builds share image endpoints with optional cache-busting version", () => {
    expect(buildShareImageEndpoint("review", "abc-123", "story")).toBe(
      "/api/share/review/abc-123?format=story"
    )
    expect(buildShareImageEndpoint("review", "abc-123", "post", "1z9a")).toBe(
      "/api/share/review/abc-123?format=post&v=1z9a"
    )
    expect(buildShareImageEndpoint("profile", "yisus", "story", "k2p")).toBe(
      "/api/share/profile/yisus?format=story&v=k2p"
    )
  })
})
