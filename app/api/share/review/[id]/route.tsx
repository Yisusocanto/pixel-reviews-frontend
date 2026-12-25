import { ReviewShareCardTemplate } from "@/components/share/og-card-primitives"
import { getReviewByIdAction } from "@/features/reviews/actions"
import { Review } from "@/features/reviews/types"
import { fetchOgAvatarDataUrl } from "@/lib/og-avatar"
import {
  getShareCardDimensions,
  ShareCardFormat,
} from "@/lib/og-image-utils"
import { ImageResponse } from "next/og"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const rawFormat = request.nextUrl.searchParams.get("format")
  const format: ShareCardFormat = rawFormat === "post" ? "post" : "story"
  const dimensions = getShareCardDimensions(format)

  let review: Review | null = null
  try {
    review = await getReviewByIdAction(id)
  } catch {
    return NextResponse.json({ detail: "Review not found" }, { status: 404 })
  }

  const avatarSrc = await fetchOgAvatarDataUrl(
    review.user?.profilePhotoUrl,
    112
  )

  const hasVersion = Boolean(request.nextUrl.searchParams.get("v"))

  return new ImageResponse(
    <ReviewShareCardTemplate
      review={review}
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
