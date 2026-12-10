"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useUserAffinity } from "@/features/affinity/hooks"
import { UserAffinity } from "@/features/affinity/types"
import {
  AFFINITY_TIER_META,
  getAvatarFallbackClass,
  getGapLabel,
} from "@/features/affinity/utils"
import { getIgdbImageUrl } from "@/lib/igdb-image"
import { cn } from "@/lib/utils"
import { ChevronDown, ChevronUp, Star } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

interface UserAffinityViewProps {
  username: string
  initialData?: UserAffinity
}

const RING_RADIUS = 52
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function scoreToPercent(score: number): number {
  return ((score - 1) / 4) * 100
}

function UserAffinityView({ username, initialData }: UserAffinityViewProps) {
  const { data, isLoading, isError, refetch } = useUserAffinity(
    username,
    initialData,
    true
  )
  const [showAllGames, setShowAllGames] = useState(false)

  if (isLoading && !data) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Could not load taste affinity right now.
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  const tierMeta = data.tier ? AFFINITY_TIER_META[data.tier] : null
  const progressRatio = data.hasEnoughData
    ? (data.matchPercentage ?? 0) / 100
    : Math.min(1, data.commonGamesCount / Math.max(1, data.minCommonGames))
  const strokeOffset = RING_CIRCUMFERENCE * (1 - progressRatio)
  const remainingGames = Math.max(
    0,
    data.minCommonGames - data.commonGamesCount
  )

  const visibleSideBySide = showAllGames
    ? data.sideBySide
    : data.sideBySide.slice(0, 8)

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.22em] text-primary uppercase">
              Affinity
            </span>
            <h2 className="mt-0.5 font-heading text-2xl font-black tracking-tight uppercase sm:text-3xl">
              You &amp; @{data.targetUser.username}
            </h2>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-primary" />
              <span>You</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-violet-500" />
              <span>@{data.targetUser.username}</span>
            </span>
          </div>
        </div>

        <section className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="relative flex size-36 items-center justify-center sm:size-40">
              <svg
                className="-rotate-90"
                viewBox="0 0 120 120"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="6"
                  className="stroke-border"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeOffset}
                  className={cn(
                    "transition-all duration-500",
                    tierMeta ? tierMeta.ringClass : "stroke-primary/45"
                  )}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {data.hasEnoughData && data.matchPercentage !== null ? (
                  <>
                    <div className="flex items-baseline gap-0.5">
                      <span className="font-heading text-4xl font-black tracking-tight text-foreground tabular-nums sm:text-5xl">
                        {data.matchPercentage}
                      </span>
                      <span className="font-mono text-base font-bold text-muted-foreground">
                        %
                      </span>
                    </div>
                    <span className="mt-0.5 font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
                      Match
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-heading text-3xl font-black tracking-tight text-foreground tabular-nums">
                      {data.commonGamesCount}/{data.minCommonGames}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                      Common
                    </span>
                  </>
                )}
              </div>
            </div>

            {data.hasEnoughData && tierMeta ? (
              <div className="mt-4">
                <p
                  className={cn(
                    "font-heading text-xl font-black tracking-wide uppercase",
                    tierMeta.textClass
                  )}
                >
                  {tierMeta.label}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tierMeta.subtitle}
                </p>
              </div>
            ) : (
              <div className="mt-4 max-w-md">
                <p className="font-heading text-lg font-black tracking-wide text-foreground uppercase">
                  Keep Rating to Unlock Match
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Rate {remainingGames} more{" "}
                  {remainingGames === 1 ? "game" : "games"} in common with @
                  {data.targetUser.username} to calculate your affinity score.
                </p>
              </div>
            )}

            <div className="mt-7 grid w-full grid-cols-3 gap-4 border-t border-border/70 pt-6">
              <div>
                <p className="font-heading text-2xl font-black text-foreground tabular-nums sm:text-3xl">
                  {data.commonGamesCount}
                </p>
                <p className="mt-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  In Common
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl font-black text-foreground tabular-nums sm:text-3xl">
                  {data.sharedFavoritesCount}
                </p>
                <p className="mt-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Shared Favs
                </p>
              </div>
              <div>
                <p className="inline-flex items-center justify-center gap-1 font-heading text-2xl font-black text-foreground tabular-nums sm:text-3xl">
                  <span>
                    {data.avgGap !== null && data.avgGap !== undefined
                      ? data.avgGap.toFixed(1)
                      : "—"}
                  </span>
                  {data.avgGap !== null && data.avgGap !== undefined && (
                    <Star className="size-5 fill-foreground text-foreground" />
                  )}
                </p>
                <p className="mt-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Avg Gap
                </p>
              </div>
            </div>
          </div>
        </section>

        {data.sideBySide.length > 0 && (
          <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-semibold tracking-[0.22em] text-muted-foreground uppercase">
                Side by Side
              </h3>
              <span className="text-xs text-muted-foreground">
                Closest agreements first, biggest clashes last
              </span>
            </div>

            <div className="hidden items-center gap-4 border-b border-border/60 pb-2 sm:grid sm:grid-cols-[minmax(160px,1.2fr)_2fr_88px]">
              <span />
              <div className="relative h-4 font-mono text-[10px] text-muted-foreground">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    style={{ left: `${scoreToPercent(star)}%` }}
                    className="absolute -translate-x-1/2"
                  >
                    {star}★
                  </span>
                ))}
              </div>
              <span />
            </div>

            <div className="divide-y divide-border/50">
              {visibleSideBySide.map((item) => {
                const viewerPos = scoreToPercent(item.viewerScore)
                const targetPos = scoreToPercent(item.targetScore)
                const minPos = Math.min(viewerPos, targetPos)
                const maxPos = Math.max(viewerPos, targetPos)
                const gapLabel = getGapLabel(item.gap, item.agreement)

                return (
                  <div
                    key={item.game.id}
                    className="grid grid-cols-[1fr_auto] items-center gap-3 py-3 sm:grid-cols-[minmax(160px,1.2fr)_2fr_88px] sm:gap-4"
                  >
                    <Link
                      href={`/games/${item.game.slug}`}
                      className="group flex min-w-0 items-center gap-3"
                    >
                      <div className="relative aspect-2/3 w-8 shrink-0 overflow-hidden rounded border border-border/80 bg-secondary">
                        <Image
                          src={getIgdbImageUrl(
                            item.game.imageUrl,
                            "t_cover_small"
                          )}
                          alt={item.game.title}
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </div>
                      <span className="truncate font-heading text-xs font-bold tracking-wide text-foreground uppercase transition-colors group-hover:text-primary sm:text-sm">
                        {item.game.title}
                      </span>
                    </Link>

                    <div className="hidden sm:block">
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <div className="relative flex h-6 w-full items-center">
                              <div className="h-px w-full bg-border" />
                              {[1, 2, 3, 4, 5].map((tick) => (
                                <span
                                  key={tick}
                                  style={{ left: `${scoreToPercent(tick)}%` }}
                                  className="absolute h-2 w-px -translate-x-1/2 bg-border"
                                />
                              ))}

                              {item.gap > 0 && (
                                <div
                                  style={{
                                    left: `${minPos}%`,
                                    width: `${maxPos - minPos}%`,
                                  }}
                                  className={cn(
                                    "absolute h-0.5 rounded-full",
                                    item.agreement === "close"
                                      ? "bg-primary/50"
                                      : "bg-muted-foreground/45"
                                  )}
                                />
                              )}

                              {item.gap === 0 ? (
                                <span
                                  style={{ left: `${viewerPos}%` }}
                                  className="absolute size-4 -translate-x-1/2 rounded-full bg-primary ring-2 ring-violet-500"
                                />
                              ) : (
                                <>
                                  <span
                                    style={{ left: `${targetPos}%` }}
                                    className="absolute size-3 -translate-x-1/2 rounded-full bg-violet-500 ring-2 ring-card"
                                  />
                                  <span
                                    style={{ left: `${viewerPos}%` }}
                                    className="absolute size-3 -translate-x-1/2 rounded-full bg-primary ring-2 ring-card"
                                  />
                                </>
                              )}
                            </div>
                          }
                        />
                        <TooltipContent>
                          <span>
                            You: {item.viewerScore}★ · @
                            {data.targetUser.username}: {item.targetScore}★
                          </span>
                        </TooltipContent>
                      </Tooltip>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground sm:hidden">
                        <span className="text-primary">
                          {item.viewerScore}★
                        </span>{" "}
                        /{" "}
                        <span className="text-violet-400">
                          {item.targetScore}★
                        </span>
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[11px] font-semibold tracking-wider uppercase",
                          item.agreement === "perfect"
                            ? "text-primary"
                            : item.agreement === "close"
                              ? "text-foreground"
                              : "text-muted-foreground"
                        )}
                      >
                        {gapLabel}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {data.sideBySide.length > 8 && (
              <div className="mt-4 flex justify-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllGames((prev) => !prev)}
                  className="gap-1.5 font-mono text-xs uppercase"
                >
                  {showAllGames ? (
                    <>
                      <span>Show fewer</span>
                      <ChevronUp className="size-3.5" />
                    </>
                  ) : (
                    <>
                      <span>Show all {data.sideBySide.length} games</span>
                      <ChevronDown className="size-3.5" />
                    </>
                  )}
                </Button>
              </div>
            )}

            {data.sharedGenres.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                <span className="mr-1 font-mono text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  You Both Love
                </span>
                {data.sharedGenres.map((genre) => (
                  <Link
                    key={genre.id}
                    href={`/games/genre/${genre.slug}`}
                    className="inline-flex items-center rounded-full border border-border/80 bg-secondary/70 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    {genre.name}
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {data.circleRanking.totalFollowing > 0 && (
          <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h3 className="font-mono text-xs font-semibold tracking-[0.22em] text-muted-foreground uppercase">
              Within Your Circle
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {data.circleRanking.targetIsFollowed &&
              data.circleRanking.targetRank ? (
                <>
                  <span className="font-semibold text-foreground">
                    @{data.targetUser.username}
                  </span>{" "}
                  is your{" "}
                  <span className="font-semibold text-foreground">
                    #{data.circleRanking.targetRank} closest match
                  </span>{" "}
                  of {data.circleRanking.rankedFollowingCount} ranked{" "}
                  {data.circleRanking.rankedFollowingCount === 1
                    ? "person"
                    : "people"}{" "}
                  you follow.
                </>
              ) : data.circleRanking.targetIsFollowed ? (
                <>
                  Rate at least {data.minCommonGames} games in common with{" "}
                  <span className="font-semibold text-foreground">
                    @{data.targetUser.username}
                  </span>{" "}
                  to rank them in your circle.
                </>
              ) : (
                <>
                  You don&apos;t follow{" "}
                  <span className="font-semibold text-foreground">
                    @{data.targetUser.username}
                  </span>{" "}
                  yet. Here is how your followed circle ranks (
                  {data.circleRanking.rankedFollowingCount} of{" "}
                  {data.circleRanking.totalFollowing} ranked).
                </>
              )}
            </p>

            {data.circleRanking.items.length > 0 && (
              <div className="mt-4 flex flex-col gap-3">
                {data.circleRanking.items.map((item) => (
                  <Link
                    key={item.user.id}
                    href={`/users/${item.user.username}`}
                    className="group grid grid-cols-[minmax(120px,auto)_1fr_36px] items-center gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar size="sm" className="size-7">
                        <AvatarImage
                          src={item.user.profilePhotoUrl ?? undefined}
                          alt={`@${item.user.username}`}
                        />
                        <AvatarFallback
                          className={cn(
                            "text-[11px] font-bold uppercase",
                            getAvatarFallbackClass(item.user.username)
                          )}
                        >
                          {item.user.username.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={cn(
                          "truncate text-sm transition-colors group-hover:text-primary",
                          item.isTarget
                            ? "font-bold text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        @{item.user.username}
                      </span>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        style={{ width: `${item.matchPercentage}%` }}
                        className={cn(
                          "h-full rounded-full transition-all",
                          item.isTarget
                            ? "bg-primary"
                            : "bg-muted-foreground/35 group-hover:bg-muted-foreground/60"
                        )}
                      />
                    </div>

                    <span
                      className={cn(
                        "text-right font-mono text-xs tabular-nums",
                        item.isTarget
                          ? "font-bold text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {item.matchPercentage}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {data.sharedFavorites.length > 0 && (
          <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h3 className="mb-4 font-mono text-xs font-semibold tracking-[0.22em] text-muted-foreground uppercase">
              Shared Favorites
            </h3>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-4">
              {data.sharedFavorites.map((game) => (
                <Link
                  key={game.id}
                  href={`/games/${game.slug}`}
                  className="group relative aspect-2/3 overflow-hidden rounded-lg border border-border/80 bg-secondary transition-colors hover:border-primary/60"
                >
                  <Image
                    src={getIgdbImageUrl(game.imageUrl, "t_cover_big")}
                    alt={game.title}
                    fill
                    sizes="(max-width: 640px) 30vw, 180px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/40 to-transparent p-2">
                    <p className="line-clamp-2 text-xs font-semibold text-white">
                      {game.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </TooltipProvider>
  )
}

export default UserAffinityView
