import { ProfileShareCardTemplate } from "@/components/share/og-card-primitives"
import { Game } from "@/features/games/types"
import {
  getUserAction,
  getUserFavGamesAction,
  getUserStatsAction,
} from "@/features/users/actions"
import { User, UserStats } from "@/features/users/types"
import { fetchOgAvatarDataUrl } from "@/lib/og-avatar"
import {
  getShareCardDimensions,
  ShareCardFormat,
} from "@/lib/og-image-utils"
import { ImageResponse } from "next/og"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params
  const rawFormat = request.nextUrl.searchParams.get("format")
  const format: ShareCardFormat = rawFormat === "post" ? "post" : "story"
  const dimensions = getShareCardDimensions(format)

  let user: User | null = null
  let userStats: UserStats | undefined = undefined
  let favGames: Game[] = []

  try {
    const [fetchedUser, fetchedStats, fetchedFavs] = await Promise.all([
      getUserAction(username),
      getUserStatsAction(username).catch(() => undefined),
      getUserFavGamesAction(username).catch(() => []),
    ])
    user = fetchedUser ?? null
    userStats = fetchedStats
    favGames = fetchedFavs ?? []
  } catch {
    return NextResponse.json({ detail: "Player not found" }, { status: 404 })
  }

  if (!user) {
    return NextResponse.json({ detail: "Player not found" }, { status: 404 })
  }

  const avatarSrc = await fetchOgAvatarDataUrl(
    user.profilePhotoUrl,
    format === "story" ? 208 : 176
  )

  const hasVersion = Boolean(request.nextUrl.searchParams.get("v"))

  return new ImageResponse(
    <ProfileShareCardTemplate
      user={user}
      userStats={userStats}
      favGames={favGames}
      format={format}
      avatarSrc={avatarSrc}
    />,
    {
      ...dimensions,
      headers: {
        "Cache-Control": hasVersion
          ? "public, max-age=3600, s-maxage=86400"
          : "public, max-age=60, s-maxage=300",
      },
    }
  )
}
