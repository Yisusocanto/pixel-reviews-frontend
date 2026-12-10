import { auth } from "@/auth"
import { getAllReviewsAction } from "@/features/reviews/actions"
import FeedReviewsSection from "@/features/reviews/components/feed-reviews-section"
import { ReviewPagination } from "@/features/reviews/types"
import { parseFeedType } from "@/types/feed"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Latest Community Video Game Reviews",
  description:
    "Read the latest unfiltered video game reviews, star ratings, and discussions posted by players right after rolling credits.",
  alternates: {
    canonical: "/feed",
  },
  openGraph: {
    type: "website",
    siteName: "Pixel Reviews",
    title: "Latest Community Video Game Reviews | Pixel Reviews",
    description:
      "Read the latest unfiltered video game reviews, star ratings, and discussions posted by players right after rolling credits.",
    url: "/feed",
  },
  twitter: {
    card: "summary_large_image",
    title: "Latest Community Video Game Reviews | Pixel Reviews",
    description:
      "Read the latest unfiltered video game reviews, star ratings, and discussions posted by players right after rolling credits.",
  },
}

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<{ feed?: string | string[] }>
}) {
  const resolvedSearchParams = await searchParams
  const initialFeed = parseFeedType(resolvedSearchParams.feed)
  const session = initialFeed === "following" ? await auth() : null
  let initialReviews: ReviewPagination | undefined = undefined

  if (initialFeed === "community" || session?.user) {
    try {
      initialReviews = await getAllReviewsAction(1, 10, initialFeed)
    } catch {
      initialReviews = undefined
    }
  }

  return (
    <FeedReviewsSection
      initialReviews={initialReviews}
      initialFeed={initialFeed}
    />
  )
}
