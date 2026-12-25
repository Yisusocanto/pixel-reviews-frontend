import { getIgdbImageUrl, IgdbImageSize } from "@/lib/igdb-image"

export type ShareCardFormat = "story" | "post"

export function getShareCardDimensions(format: ShareCardFormat): {
  width: number
  height: number
} {
  return format === "story"
    ? { width: 1080, height: 1920 }
    : { width: 1080, height: 1350 }
}

export function getOgSafeImageUrl(
  url: string | null | undefined,
  size: IgdbImageSize = "t_cover_big_2x"
): string | null {
  if (!url) return null

  if (url.includes("images.igdb.com")) {
    const sized = getIgdbImageUrl(url, size)
    return sized.replace(/\.webp(\?.*)?$/i, ".jpg$1")
  }

  if (/\.(png|jpe?g|gif|svg)(\?.*)?$/i.test(url)) {
    return url
  }

  return null
}

export function truncateText(text: string, maxLength: number): string {
  const cleaned = text.replace(/\s+/g, " ").trim()
  if (cleaned.length <= maxLength) {
    return cleaned
  }
  return `${cleaned.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`
}

export function buildXShareUrl(text: string, url: string): string {
  const endpoint = new URL("https://x.com/intent/tweet")
  endpoint.searchParams.set("text", text)
  endpoint.searchParams.set("url", url)
  return endpoint.toString()
}

export function buildRedditShareUrl(title: string, url: string): string {
  const endpoint = new URL("https://www.reddit.com/submit")
  endpoint.searchParams.set("title", title)
  endpoint.searchParams.set("url", url)
  return endpoint.toString()
}

export function buildWhatsAppShareUrl(text: string, url: string): string {
  const endpoint = new URL("https://wa.me/")
  endpoint.searchParams.set("text", `${text} ${url}`)
  return endpoint.toString()
}

function hashVersionInput(input: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

function normalizeTimestamp(value: Date | string | null | undefined): string {
  if (!value) return ""
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : String(value.getTime())
  }
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? String(parsed) : String(value)
}

export function buildReviewShareVersion(review: {
  updatedAt?: Date | string | null
  score?: number | null
  title?: string | null
  content?: string | null
  containsSpoilers?: boolean | null
  user?: {
    username?: string | null
    profilePhotoUrl?: string | null
  } | null
}): string {
  return hashVersionInput(
    [
      normalizeTimestamp(review.updatedAt),
      review.score ?? "",
      review.title ?? "",
      review.content ?? "",
      review.containsSpoilers ? "1" : "0",
      review.user?.username ?? "",
      review.user?.profilePhotoUrl ?? "",
    ].join("|")
  )
}

export function buildProfileShareVersion(params: {
  user: {
    username: string
    bio?: string | null
    profilePhotoUrl?: string | null
    updatedAt?: Date | string | null
  }
  userStats?: {
    totalReviews?: number | null
    totalRatings?: number | null
    avgRating?: number | null
  } | null
  favGames?: Array<{ id: string }> | null
}): string {
  const topFourIds = (params.favGames ?? [])
    .slice(0, 4)
    .map((game) => game.id)
    .join(",")

  return hashVersionInput(
    [
      params.user.username,
      params.user.bio ?? "",
      params.user.profilePhotoUrl ?? "",
      normalizeTimestamp(params.user.updatedAt),
      params.userStats?.totalReviews ?? "",
      params.userStats?.totalRatings ?? "",
      params.userStats?.avgRating ?? "",
      topFourIds,
    ].join("|")
  )
}

export function buildShareImageEndpoint(
  kind: "review" | "profile",
  idOrUsername: string,
  format: ShareCardFormat,
  version?: string | null
): string {
  const base = `/api/share/${kind}/${encodeURIComponent(idOrUsername)}?format=${format}`
  return version ? `${base}&v=${encodeURIComponent(version)}` : base
}
