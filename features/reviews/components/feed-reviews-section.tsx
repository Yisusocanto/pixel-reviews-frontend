"use client"

import LoginModal from "@/components/auth/login-modal"
import { Button } from "@/components/ui/button"
import { SkeletonGroup } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import FeedCommentsSection from "@/features/comments/components/feed-comments-section"
import ReviewCard from "@/features/reviews/components/review-card"
import ReviewCardSkeleton from "@/features/reviews/components/review-card-skeleton"
import { useReviews } from "@/features/reviews/hooks"
import { Review, ReviewPagination } from "@/features/reviews/types"
import { DEFAULT_FEED_TYPE, FeedType, parseFeedType } from "@/types/feed"
import dayjs from "dayjs"
import { Globe, LogIn, Users } from "lucide-react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useCallback, useEffect, useState } from "react"
import { useInView } from "react-intersection-observer"

interface Props {
  initialReviews?: ReviewPagination
  initialFeed?: FeedType
}

function FeedPageFallback() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      <SkeletonGroup label="Loading reviews" className="flex flex-col gap-4">
        {Array.from({ length: 3 }, (_, i) => (
          <ReviewCardSkeleton key={i} />
        ))}
      </SkeletonGroup>
    </div>
  )
}

function FeedReviewsContent({
  initialReviews,
  initialFeed = DEFAULT_FEED_TYPE,
}: Props) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const { status } = useSession()
  const [selectedReview, setSelectedReview] = useState<Review | undefined>()
  const [authModalOpen, setAuthModalOpen] = useState(false)

  const activeFeed = parseFeedType(searchParams.get("feed"))
  const isFollowingFeed = activeFeed === "following"
  const requiresAuth = isFollowingFeed && status === "unauthenticated"
  const isAuthChecking = isFollowingFeed && status === "loading"
  const queryEnabled = !isFollowingFeed || status === "authenticated"
  const initialPage =
    activeFeed === initialFeed && queryEnabled ? initialReviews : undefined

  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useReviews(activeFeed, initialPage, queryEnabled)

  const reviews = data?.pages
    .flatMap((page) => page.items)
    .filter((review) => Boolean(review.title?.trim() && review.content?.trim()))

  const { ref, inView } = useInView({
    threshold: 0,
    rootMargin: "400px 0px",
  })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage && queryEnabled) {
      fetchNextPage()
    }
  }, [inView, fetchNextPage, hasNextPage, isFetchingNextPage, queryEnabled])

  const today = dayjs().format("DD/MM/YYYY")

  const handleCommentSelection = (newReview: Review) => {
    if (selectedReview && selectedReview.id === newReview.id) {
      setSelectedReview(undefined)
      return
    }

    setSelectedReview(newReview)
  }

  const handleFeedChange = useCallback(
    (value: unknown) => {
      const nextFeed = parseFeedType(String(value))
      if (nextFeed === activeFeed) {
        return
      }

      setSelectedReview(undefined)
      const params = new URLSearchParams(searchParams.toString())
      if (nextFeed === "following") {
        params.set("feed", nextFeed)
      } else {
        params.delete("feed")
      }

      const queryString = params.toString()
      const url = queryString ? `${pathname}?${queryString}` : pathname
      router.replace(url, { scroll: false })
    },
    [activeFeed, searchParams, pathname, router]
  )

  return (
    <div className="flex min-h-svh flex-row items-start justify-between">
      <div className="min-w-0 flex-1">
        <header className="relative isolate overflow-hidden border-b border-border/80 bg-background/60 px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
          <div className="app-grid pointer-events-none absolute inset-0 -z-10" />
          <div className="pointer-events-none absolute -top-24 right-[-10%] -z-10 size-96 rounded-full bg-primary/12 blur-[100px]" />

          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-block font-mono text-xs font-semibold tracking-[0.25em] text-primary uppercase">
                The game goes on here
              </span>
              <h1 className="mt-3 font-heading text-4xl leading-[1.02] font-black tracking-tight sm:text-5xl lg:text-6xl">
                Community Reviews.
                <br />
                <span className="text-primary">No filters</span>
                <span className="ml-[0.06em] inline-block size-[0.14em] bg-foreground align-baseline" />
              </h1>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-md border border-border bg-card/80 px-3 py-1.5 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              <span className="size-1.5 rounded-full bg-primary" />
              {today}
            </div>
          </div>
        </header>

        <div className="border-b border-border/80 bg-background/40">
          <div className="mx-auto w-full max-w-5xl px-4 py-2 sm:px-6 lg:px-10">
            <Tabs value={activeFeed} onValueChange={handleFeedChange}>
              <TabsList variant="line">
                <TabsTrigger value="community" className="gap-1.5 px-3">
                  <Globe className="size-3.5" />
                  Community
                </TabsTrigger>
                <TabsTrigger value="following" className="gap-1.5 px-3">
                  <Users className="size-3.5" />
                  Following
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-10">
          {requiresAuth ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
              <div className="flex size-11 items-center justify-center rounded-full border border-border bg-background/70 text-primary">
                <LogIn className="size-5" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h2 className="font-heading text-lg font-bold tracking-tight">
                  Sign in to see your Following feed
                </h2>
                <p className="text-sm text-muted-foreground">
                  Follow players you like to read their latest game reviews in
                  one dedicated stream.
                </p>
              </div>
              <Button type="button" onClick={() => setAuthModalOpen(true)}>
                Sign in
              </Button>
              <LoginModal
                open={authModalOpen}
                onOpenChange={setAuthModalOpen}
                defaultTab="sign-in"
              />
            </div>
          ) : isLoading || isAuthChecking ? (
            <SkeletonGroup
              label="Loading reviews"
              className="flex flex-col gap-4"
            >
              {Array.from({ length: 3 }, (_, i) => (
                <ReviewCardSkeleton key={i} />
              ))}
            </SkeletonGroup>
          ) : reviews && reviews.length > 0 ? (
            <div className="flex flex-col gap-5">
              {reviews.map((review, index) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  priority={index < 2}
                  onCommentButtonClick={handleCommentSelection}
                  commentsSelected={selectedReview?.id === review.id}
                />
              ))}
              <div ref={ref} className="py-6 text-center">
                {isFetchingNextPage && <ReviewCardSkeleton />}
                {!hasNextPage && reviews.length > 0 && (
                  <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                    End of feed
                  </p>
                )}
              </div>
            </div>
          ) : isFollowingFeed ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
              <div className="flex size-11 items-center justify-center rounded-full border border-border bg-background/70 text-primary">
                <Users className="size-5" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h2 className="font-heading text-lg font-bold tracking-tight">
                  Your following feed is empty
                </h2>
                <p className="text-sm text-muted-foreground">
                  Follow other players to see their newest reviews appear here.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/search?type=users">Discover players</Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-card/40 py-16 text-center">
              <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                No reviews yet
              </span>
            </div>
          )}
        </div>
      </div>
      {selectedReview && (
        <FeedCommentsSection
          selectedReview={selectedReview}
          onClose={() => setSelectedReview(undefined)}
        />
      )}
    </div>
  )
}

export default function FeedReviewsSection({
  initialReviews,
  initialFeed = DEFAULT_FEED_TYPE,
}: Props) {
  return (
    <Suspense fallback={<FeedPageFallback />}>
      <FeedReviewsContent
        initialReviews={initialReviews}
        initialFeed={initialFeed}
      />
    </Suspense>
  )
}
