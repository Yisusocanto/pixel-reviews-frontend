"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge-2"
import { Button } from "@/components/ui/button"
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import FollowButton from "@/features/follows/components/follow-button"
import ProfileFollowButton from "@/features/follows/components/profile-follow-button"
import {
  useFollowSummary,
  useUserFollowers,
  useUserFollowing,
} from "@/features/follows/hooks"
import { FollowListTab, FollowSummary } from "@/features/follows/types"
import { User, UserCursorPagination } from "@/features/users/types"
import { cn } from "@/lib/utils"
import { ArrowLeft, Users } from "lucide-react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useInView } from "react-intersection-observer"

interface FollowsListViewProps {
  user: User
  activeTab: FollowListTab
  initialFollowSummary?: FollowSummary
  initialList?: UserCursorPagination
}

function FollowCardSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/60 p-4">
      <div className="flex min-w-0 items-center gap-3.5">
        <Skeleton className="size-11 shrink-0 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3.5 w-16" />
        </div>
      </div>
      <Skeleton className="h-7 w-24 shrink-0 rounded-md" />
    </div>
  )
}

export function FollowsListView({
  user,
  activeTab: initialTab,
  initialFollowSummary,
  initialList,
}: FollowsListViewProps) {
  const { data: session } = useSession()
  const [currentTab, setCurrentTab] = useState<FollowListTab>(initialTab)

  const currentUsername = session?.user?.username
  const ownProfile = currentUsername === user.username

  const { data: summary } = useFollowSummary(user.username, initialFollowSummary)

  const followersQuery = useUserFollowers(
    user.username,
    initialTab === "followers" ? initialList : undefined,
    currentTab === "followers"
  )
  const followingQuery = useUserFollowing(
    user.username,
    initialTab === "following" ? initialList : undefined,
    currentTab === "following"
  )

  const activeQuery =
    currentTab === "followers" ? followersQuery : followingQuery
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = activeQuery
  const users = activeQuery.data?.pages.flatMap((page) => page.users) ?? []

  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0,
    rootMargin: "300px 0px",
  })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  const handleTabChange = (nextTab: FollowListTab) => {
    if (nextTab === currentTab) return
    setCurrentTab(nextTab)
    window.history.replaceState(null, "", `/users/${user.username}/${nextTab}`)
  }

  const totalFollowers = summary?.totalFollowers ?? 0
  const totalFollowing = summary?.totalFollowing ?? 0

  return (
    <div className="flex flex-1 flex-col">
      <header className="relative isolate overflow-hidden border-b border-border/80 bg-background/60 px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="app-grid pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -top-24 right-[-10%] -z-10 size-80 rounded-full bg-primary/12 blur-[100px]" />

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
          <Link
            href={`/users/${user.username}`}
            className="inline-flex w-fit items-center gap-1.5 font-mono text-xs tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to @{user.username}</span>
          </Link>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <Avatar className="size-16 shrink-0 sm:size-20">
                <AvatarImage
                  src={user.profilePhotoUrl ?? undefined}
                  alt={`@${user.username}'s profile photo`}
                  className="object-cover"
                />
                <AvatarFallback className="bg-card text-xl font-black uppercase">
                  {user.username.slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block font-mono text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
                    Network
                  </span>
                  {summary?.followsYou && !ownProfile && (
                    <Badge variant="outline" size="xs">
                      Follows you
                    </Badge>
                  )}
                </div>
                <h1 className="mt-1 truncate font-heading text-2xl font-black tracking-tight sm:text-3xl md:text-4xl">
                  @{user.username}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {currentTab === "followers"
                    ? "Players following this profile"
                    : "Players this profile follows"}
                </p>
              </div>
            </div>

            {!ownProfile && (
              <div className="self-start sm:self-auto">
                <ProfileFollowButton
                  username={user.username}
                  initialFollowSummary={initialFollowSummary}
                />
              </div>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Follow connections"
            className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={currentTab === "followers"}
              onClick={() => handleTabChange("followers")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
                currentTab === "followers"
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border bg-card/70 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
              )}
            >
              <span>Followers</span>
              <span className="font-mono text-xs tabular-nums">
                {totalFollowers}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currentTab === "following"}
              onClick={() => handleTabChange("following")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
                currentTab === "following"
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border bg-card/70 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
              )}
            >
              <span>Following</span>
              <span className="font-mono text-xs tabular-nums">
                {totalFollowing}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-10">
        {activeQuery.isLoading ? (
          <SkeletonGroup
            label="Loading players"
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <FollowCardSkeleton key={index} />
            ))}
          </SkeletonGroup>
        ) : activeQuery.isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card/50 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              Could not load this list right now.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => activeQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-border bg-card/50 py-20 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-border bg-card">
              <Users className="size-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              {currentTab === "followers"
                ? `@${user.username} doesn't have any followers yet.`
                : `@${user.username} isn't following anyone yet.`}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {users.map((item) => {
                const isSelf = currentUsername === item.username

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-xs transition-colors hover:border-foreground/20"
                  >
                    <Link
                      href={`/users/${item.username}`}
                      className="flex min-w-0 flex-1 items-center gap-3.5"
                    >
                      <Avatar className="size-11 shrink-0">
                        <AvatarImage
                          src={item.profilePhotoUrl ?? undefined}
                          alt={`@${item.username}'s profile photo`}
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-secondary text-xs font-bold uppercase">
                          {item.username.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0">
                        <p className="truncate font-mono text-sm font-semibold text-foreground transition-colors hover:text-primary">
                          @{item.username}
                        </p>
                        {item.followsYou && !isSelf && (
                          <Badge variant="outline" size="xs" className="mt-1">
                            Follows you
                          </Badge>
                        )}
                      </div>
                    </Link>

                    <FollowButton
                      targetUsername={item.username}
                      isFollowing={item.following}
                      size="sm"
                      className="shrink-0"
                    />
                  </div>
                )
              })}
            </div>

            {isFetchingNextPage && (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground">
                <Spinner className="size-4" />
                <span>Loading more players...</span>
              </div>
            )}

            <div ref={loadMoreRef} className="h-2 w-full" aria-hidden="true" />
          </>
        )}
      </main>
    </div>
  )
}

export default FollowsListView
