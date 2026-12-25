import { auth } from "@/auth"
import ShareDialog from "@/components/share/share-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge-2"
import { Button } from "@/components/ui/button"
import RatingDistributionCard from "@/components/ui/rating-distribution-card"
import { getUserAffinityAction } from "@/features/affinity/actions"
import { UserAffinity } from "@/features/affinity/types"
import { getFollowSummaryAction } from "@/features/follows/actions"
import ProfileFollowButton from "@/features/follows/components/profile-follow-button"
import { FollowSummary } from "@/features/follows/types"
import { Game } from "@/features/games/types"
import { ReviewPagination } from "@/features/reviews/types"
import {
  getUserAction,
  getUserFavGamesAction,
  getUserReviewsAction,
  getUserStatsAction,
} from "@/features/users/actions"
import FavGamesSection from "@/features/users/components/fav-games-section"
import FollowsSection from "@/features/users/components/follows-section"
import ProfilePhotoDialog from "@/features/users/components/profile-photo-dialog"
import UpdateUserDialog from "@/features/users/components/update-user-dialog"
import UserProfileTabs from "@/features/users/components/user-profile-tabs"
import UserReviewSection from "@/features/users/components/users-reviews-section"
import UsersWishlistSection from "@/features/users/components/users-wishlist-section"
import { User, UserStats } from "@/features/users/types"
import { buildProfileShareVersion } from "@/lib/og-image-utils"
import dayjs from "dayjs"
import { Share2 } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"

const getCachedUserData = cache(
  async (
    username: string
  ): Promise<{
    user: User
    userStats?: UserStats
    initialReviews?: ReviewPagination
    initialFavGames?: Game[]
    followSummary?: FollowSummary
  }> => {
    const [user, userStats, initialReviews, initialFavGames, followSummary] =
      await Promise.all([
        getUserAction(username),
        getUserStatsAction(username).catch(() => undefined),
        getUserReviewsAction(username, 1, 10).catch(() => undefined),
        getUserFavGamesAction(username).catch(() => undefined),
        getFollowSummaryAction(username).catch(() => undefined),
      ])

    return { user, userStats, initialReviews, initialFavGames, followSummary }
  }
)

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>
}): Promise<Metadata> {
  const { username } = await params

  try {
    const { user, userStats } = await getCachedUserData(username)

    if (!user) {
      return {
        title: "Player Not Found",
        robots: { index: false },
      }
    }

    const pageTitle = `@${user.username}'s Game Reviews & Wishlist`
    const reviewSummary =
      userStats && userStats.totalReviews > 0
        ? `${userStats.totalReviews} game ${userStats.totalReviews === 1 ? "review" : "reviews"} and ${userStats.totalRatings} ratings`
        : "video game reviews, favorite games, and wishlist"

    const bioSnippet = user.bio ? ` ${user.bio.trim()}` : ""
    const rawDescription = `Explore @${user.username}'s ${reviewSummary} on Pixel Reviews.${bioSnippet}`
    const description =
      rawDescription.length > 158
        ? `${rawDescription.slice(0, 157).trimEnd()}…`
        : rawDescription

    return {
      title: pageTitle,
      description,
      alternates: {
        canonical: `/users/${user.username}`,
      },
      openGraph: {
        type: "profile",
        title: `${pageTitle} | Pixel Reviews`,
        description,
        url: `/users/${user.username}`,
        images: user.profilePhotoUrl
          ? [
              {
                url: user.profilePhotoUrl,
                alt: `@${user.username}'s profile photo`,
              },
            ]
          : undefined,
      },
      twitter: {
        card: "summary",
        title: `${pageTitle} | Pixel Reviews`,
        description,
        images: user.profilePhotoUrl ? [user.profilePhotoUrl] : undefined,
      },
    }
  } catch {
    return {
      title: "Player Not Found",
      robots: {
        index: false,
      },
    }
  }
}

async function UserPage({ params }: { params: Promise<{ username: string }> }) {
  const session = await auth()
  const { username } = await params
  let user: User | undefined = undefined
  let userStats: UserStats | undefined = undefined
  let initialReviews: ReviewPagination | undefined = undefined
  let initialFavGames: Game[] | undefined = undefined
  let followSummary: FollowSummary | undefined = undefined

  try {
    ;({ user, userStats, initialReviews, initialFavGames, followSummary } =
      await getCachedUserData(username))
  } catch {
    notFound()
  }

  if (!user) {
    notFound()
  }

  const ownProfile = session?.user.username == username
  const showAffinityTab = Boolean(session && !ownProfile)

  let initialAffinity: UserAffinity | undefined = undefined
  if (showAffinityTab) {
    initialAffinity = await getUserAffinityAction(username).catch(
      () => undefined
    )
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="relative isolate overflow-hidden border-b border-border/80 bg-background/60 px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="app-grid pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -top-24 right-[-10%] -z-10 size-80 rounded-full bg-primary/12 blur-[100px]" />

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <div className="relative inline-block shrink-0">
                <Avatar className="size-20 sm:size-24 md:size-28">
                  <AvatarImage
                    src={user?.profilePhotoUrl ?? undefined}
                    alt={`@${user.username}'s profile photo`}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-card text-2xl font-black uppercase sm:text-3xl md:text-4xl">
                    {user?.username?.slice(0, 2) ?? "U"}
                  </AvatarFallback>
                </Avatar>
                {ownProfile && (
                  <div className="absolute right-0 bottom-0 z-10 translate-x-1 translate-y-1">
                    <ProfilePhotoDialog
                      initialImageUrl={user?.profilePhotoUrl}
                    />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-block font-mono text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
                    Player Profile
                  </span>
                  {followSummary?.followsYou && (
                    <Badge variant={"outline"}>Follows you</Badge>
                  )}
                </div>
                <h1 className="mt-1 truncate font-heading text-2xl font-black tracking-tight sm:text-3xl md:text-4xl">
                  @{user?.username}
                </h1>
                <span className="mt-1.5 block font-mono text-xs tracking-wider text-muted-foreground uppercase">
                  Joined{" "}
                  <time
                    dateTime={
                      user.createdAt && dayjs(user.createdAt).isValid()
                        ? dayjs(user.createdAt).toISOString()
                        : undefined
                    }
                    className="text-foreground/80"
                  >
                    {dayjs(user?.createdAt).format("DD/MM/YYYY")}
                  </time>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              {!ownProfile && (
                <ProfileFollowButton
                  username={user.username}
                  initialFollowSummary={followSummary}
                />
              )}
              <ShareDialog
                target={{
                  kind: "profile",
                  username: user.username,
                  version: buildProfileShareVersion({
                    user,
                    userStats,
                    favGames: initialFavGames,
                  }),
                }}
                trigger={
                  <Button variant="secondary" size="sm" className="gap-2">
                    <Share2 className="size-4 text-primary" />
                    <span>Share Top 4 Card</span>
                  </Button>
                }
              />
              {ownProfile && <UpdateUserDialog user={user} />}
            </div>
          </div>

          {user?.bio && (
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {user.bio}
            </p>
          )}

          <div className="flex flex-wrap items-stretch gap-3">
            <div className="rounded-lg border border-border bg-card/90 px-4 py-2.5 shadow-xs">
              <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Reviews
              </p>
              <p className="mt-0.5 font-heading text-xl font-black text-primary tabular-nums sm:text-2xl">
                {userStats?.totalReviews ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card/90 px-4 py-2.5 shadow-xs">
              <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Ratings
              </p>
              <p className="mt-0.5 font-heading text-xl font-black text-foreground tabular-nums sm:text-2xl">
                {userStats?.totalRatings ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card/90 px-4 py-2.5 shadow-xs">
              <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Likes
              </p>
              <p className="mt-0.5 font-heading text-xl font-black text-foreground tabular-nums sm:text-2xl">
                {userStats?.totalLikes ?? 0}
              </p>
            </div>

            <FollowsSection
              username={user.username}
              initialFollowSummary={followSummary}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 p-4 sm:p-6 lg:p-10">
        <UserProfileTabs
          username={user.username}
          showAffinityTab={showAffinityTab}
          initialAffinity={initialAffinity}
        >
          <FavGamesSection
            username={username}
            initialGames={initialFavGames}
          />
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:gap-10">
            <div className="order-2 flex min-w-0 flex-2 flex-col gap-8 sm:gap-10 lg:order-1">
              <RatingDistributionCard
                avgRating={userStats?.avgRating}
                totalReviews={userStats?.totalReviews}
                distribution={userStats?.ratingDistribution}
              />

              <div>
                <UserReviewSection
                  username={username}
                  ownReview={ownProfile}
                  initialReviews={initialReviews}
                />
              </div>
            </div>

            <div className="order-1 min-w-0 flex-1 lg:order-2">
              <UsersWishlistSection username={username} />
            </div>
          </div>
        </UserProfileTabs>
      </div>
    </div>
  )
}

export default UserPage
