import {
  ProfileShareCardTemplate,
  ReviewShareCardTemplate,
} from "@/components/share/og-card-primitives"
import { Review } from "@/features/reviews/types"
import { User } from "@/features/users/types"
import { fetchOgAvatarDataUrl } from "@/lib/og-avatar"
import { ImageResponse } from "next/og"
import React from "react"
import sharp from "sharp"
import { afterEach, describe, expect, it, vi } from "vitest"

function buildSampleReview(): Review {
  return {
    id: "review-123",
    gameId: "game-1",
    userId: "user-1",
    title: "Masterpiece",
    content: "Incredible combat and atmosphere from start to finish.",
    updatedAt: new Date("2026-01-10T00:00:00.000Z"),
    createdAt: new Date("2026-01-10T00:00:00.000Z"),
    score: 5,
    containsSpoilers: false,
    likesCount: 12,
    likedByUser: false,
    commentsCount: 3,
    user: {
      id: "user-1",
      username: "yisus",
      email: "yisus@example.com",
      profilePhotoUrl: "https://cdn.pixelreviews.app/avatars/u1.webp",
    },
  }
}

async function createSampleWebpBuffer(): Promise<Buffer> {
  return sharp({
    create: {
      width: 40,
      height: 20,
      channels: 4,
      background: { r: 255, g: 77, b: 0, alpha: 1 },
    },
  })
    .webp()
    .toBuffer()
}

describe("fetchOgAvatarDataUrl", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("returns null for empty, invalid, or non-http URLs without calling fetch", async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)

    const invalidInputs = [
      null,
      undefined,
      "",
      "not-a-url",
      "file:///etc/passwd",
      "javascript:alert(1)",
    ]

    for (const input of invalidInputs) {
      await expect(fetchOgAvatarDataUrl(input)).resolves.toBeNull()
    }

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("converts a fetched WebP avatar into a 112x112 PNG data URL", async () => {
    const webpBuffer = await createSampleWebpBuffer()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(new Uint8Array(webpBuffer), {
        status: 200,
        headers: {
          "content-type": "image/webp",
          "content-length": String(webpBuffer.byteLength),
        },
      })
    )
    vi.stubGlobal("fetch", fetchMock)

    const dataUrl = await fetchOgAvatarDataUrl(
      "https://cdn.pixelreviews.app/avatars/u1.webp"
    )

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(dataUrl).not.toBeNull()
    expect(dataUrl?.startsWith("data:image/png;base64,")).toBe(true)

    const base64Payload = dataUrl!.replace("data:image/png;base64,", "")
    const decodedPng = Buffer.from(base64Payload, "base64")
    const metadata = await sharp(decodedPng).metadata()

    expect(metadata.format).toBe("png")
    expect(metadata.width).toBe(112)
    expect(metadata.height).toBe(112)
  })

  it("renders converted PNG avatar and null fallback inside ReviewShareCardTemplate", async () => {
    const webpBuffer = await createSampleWebpBuffer()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(new Uint8Array(webpBuffer), {
        status: 200,
        headers: { "content-type": "image/webp" },
      })
    )
    vi.stubGlobal("fetch", fetchMock)

    const avatarSrc = await fetchOgAvatarDataUrl(
      "https://cdn.pixelreviews.app/avatars/u1.webp"
    )
    const review = buildSampleReview()

    const withAvatarResponse = new ImageResponse(
      React.createElement(ReviewShareCardTemplate, {
        review,
        format: "post",
        avatarSrc,
      }),
      { width: 1080, height: 1350 }
    )
    const withAvatarBytes = await withAvatarResponse.arrayBuffer()
    expect(withAvatarBytes.byteLength).toBeGreaterThan(0)

    const withoutAvatarResponse = new ImageResponse(
      React.createElement(ReviewShareCardTemplate, {
        review,
        format: "story",
        avatarSrc: null,
      }),
      { width: 1080, height: 1920 }
    )
    const withoutAvatarBytes = await withoutAvatarResponse.arrayBuffer()
    expect(withoutAvatarBytes.byteLength).toBeGreaterThan(0)
  })

  it("renders converted PNG avatar and null fallback inside ProfileShareCardTemplate", async () => {
    const webpBuffer = await createSampleWebpBuffer()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(new Uint8Array(webpBuffer), {
        status: 200,
        headers: { "content-type": "image/webp" },
      })
    )
    vi.stubGlobal("fetch", fetchMock)

    const avatarSrc = await fetchOgAvatarDataUrl(
      "https://cdn.pixelreviews.app/avatars/u1.webp",
      208
    )
    const user: User = {
      id: "user-1",
      username: "yisus",
      email: "yisus@example.com",
      bio: "JRPG and action RPG enjoyer.",
      profilePhotoUrl: "https://cdn.pixelreviews.app/avatars/u1.webp",
    }

    const withAvatarResponse = new ImageResponse(
      React.createElement(ProfileShareCardTemplate, {
        user,
        favGames: [],
        format: "story",
        avatarSrc,
      }),
      { width: 1080, height: 1920 }
    )
    const withAvatarBytes = await withAvatarResponse.arrayBuffer()
    expect(withAvatarBytes.byteLength).toBeGreaterThan(0)

    const withoutAvatarResponse = new ImageResponse(
      React.createElement(ProfileShareCardTemplate, {
        user,
        favGames: [],
        format: "post",
        avatarSrc: null,
      }),
      { width: 1080, height: 1350 }
    )
    const withoutAvatarBytes = await withoutAvatarResponse.arrayBuffer()
    expect(withoutAvatarBytes.byteLength).toBeGreaterThan(0)
  })

  it("returns null on HTTP errors, invalid content-type, oversized payloads, corrupt bytes, or network failures", async () => {
    const nonOkFetch = vi.fn().mockResolvedValue(
      new Response("Not Found", {
        status: 404,
        headers: { "content-type": "image/webp" },
      })
    )
    vi.stubGlobal("fetch", nonOkFetch)
    await expect(
      fetchOgAvatarDataUrl("https://cdn.pixelreviews.app/avatars/404.webp")
    ).resolves.toBeNull()

    const htmlFetch = vi.fn().mockResolvedValue(
      new Response("<html></html>", {
        status: 200,
        headers: { "content-type": "text/html" },
      })
    )
    vi.stubGlobal("fetch", htmlFetch)
    await expect(
      fetchOgAvatarDataUrl("https://cdn.pixelreviews.app/avatars/page.html")
    ).resolves.toBeNull()

    const oversizedHeaderFetch = vi.fn().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": String(6 * 1024 * 1024),
        },
      })
    )
    vi.stubGlobal("fetch", oversizedHeaderFetch)
    await expect(
      fetchOgAvatarDataUrl("https://cdn.pixelreviews.app/avatars/huge.png")
    ).resolves.toBeNull()

    const corruptFetch = vi.fn().mockResolvedValue(
      new Response(new Uint8Array([0, 1, 2, 3, 4]), {
        status: 200,
        headers: { "content-type": "image/png" },
      })
    )
    vi.stubGlobal("fetch", corruptFetch)
    await expect(
      fetchOgAvatarDataUrl("https://cdn.pixelreviews.app/avatars/corrupt.png")
    ).resolves.toBeNull()

    const rejectedFetch = vi.fn().mockRejectedValue(new Error("Network error"))
    vi.stubGlobal("fetch", rejectedFetch)
    await expect(
      fetchOgAvatarDataUrl("https://cdn.pixelreviews.app/avatars/down.png")
    ).resolves.toBeNull()
  })
})
