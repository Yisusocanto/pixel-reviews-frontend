"use client"

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useGameCircle } from "@/features/affinity/hooks"
import {
  GameCircle,
  GameCircleMember,
  OutsideCircleSuggestion,
} from "@/features/affinity/types"
import {
  formatDeltaVsViewer,
  getAvatarFallbackClass,
  getComparisonLabel,
} from "@/features/affinity/utils"
import FollowButton from "@/features/follows/components/follow-button"
import { cn } from "@/lib/utils"
import { ArrowUpRight, ChevronDown, ChevronUp, Star, Users } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

interface GameCircleSectionProps {
  gameSlug: string
  initialData?: GameCircle
}

function scoreToPercent(score: number): number {
  const clamped = Math.max(1, Math.min(5, score))
  return ((clamped - 1) / 4) * 100
}

function OutsideCircleFooter({
  suggestion,
}: {
  suggestion: OutsideCircleSuggestion
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-secondary/20 px-5 py-3.5 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Outside your circle:</span>
        <Link
          href={`/users/${suggestion.user.username}`}
          className="font-semibold text-foreground transition-colors hover:text-primary"
        >
          @{suggestion.user.username}
        </Link>
        <span>·</span>
        <span className="font-mono text-primary">
          {suggestion.matchPercentage}% match
        </span>
        <span>·</span>
        <span className="inline-flex items-center gap-0.5 font-mono text-foreground">
          {suggestion.score}
          <Star className="size-3 fill-primary text-primary" />
        </span>
        {suggestion.reviewId && (
          <Link
            href={`/reviews/${suggestion.reviewId}`}
            className="inline-flex items-center gap-0.5 text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            <span>Read review</span>
            <ArrowUpRight className="size-3" />
          </Link>
        )}
      </div>

      <FollowButton
        targetUsername={suggestion.user.username}
        isFollowing={false}
        followLabel={suggestion.followsYou ? "Follow back" : "Follow"}
        size="xs"
      />
    </div>
  )
}

function GameCircleSection({ gameSlug, initialData }: GameCircleSectionProps) {
  const { data, isLoading, isError } = useGameCircle(
    gameSlug,
    initialData,
    true
  )
  const [showAllMembers, setShowAllMembers] = useState(false)

  if (isLoading && !data) {
    return (
      <section>
        <Skeleton className="mb-3 h-6 w-56" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </section>
    )
  }

  if (isError || !data) {
    return null
  }

  const membersByScore = new Map<number, GameCircleMember[]>()
  for (const member of data.members) {
    const list = membersByScore.get(member.score) ?? []
    list.push(member)
    membersByScore.set(member.score, list)
  }

  const visibleMembers = showAllMembers
    ? data.members
    : data.members.slice(0, 6)

  return (
    <TooltipProvider>
      <section>
        <div className="mb-4">
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-primary uppercase">
            Your Circle
          </span>
          <h2 className="mt-0.5 font-heading text-xl font-black tracking-tight uppercase sm:text-2xl">
            What the people you follow think
          </h2>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {data.ratedFollowingCount === 0 ? (
            <div className="flex items-center gap-3 p-5 text-sm text-muted-foreground sm:p-6">
              <Users className="size-5 shrink-0 text-primary" />
              <p>
                {data.totalFollowing === 0
                  ? "Follow players to see how your circle rates this game."
                  : `None of the ${data.totalFollowing} ${
                      data.totalFollowing === 1 ? "player" : "players"
                    } you follow have rated this game yet.`}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 divide-y divide-border/70 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                <div className="flex flex-col justify-between gap-4 p-5 sm:p-6 lg:col-span-4">
                  <div>
                    <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Circle Avg
                    </p>
                    <p className="mt-1 font-heading text-4xl font-black tracking-tight text-foreground tabular-nums sm:text-5xl">
                      {data.circleAvg !== null && data.circleAvg !== undefined
                        ? data.circleAvg.toFixed(1)
                        : "0.0"}
                    </p>
                    {data.circleVsCommunity && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {getComparisonLabel(data.circleVsCommunity)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                    <span>
                      {data.ratedFollowingCount} of {data.totalFollowing} you
                      follow rated it
                    </span>
                    {data.viewerScore !== null &&
                      data.viewerScore !== undefined && (
                        <span>
                          You rated it{" "}
                          <span className="inline-flex items-center gap-0.5 font-semibold text-foreground">
                            {data.viewerScore.toFixed(1)}
                            <Star className="size-3 fill-primary text-primary" />
                          </span>
                        </span>
                      )}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 lg:col-span-8">
                  <div className="relative pt-10 pb-6">
                    <div className="relative h-0.5 w-full bg-border">
                      {data.communityAvg !== null &&
                        data.communityAvg !== undefined && (
                          <div
                            style={{
                              left: `${scoreToPercent(data.communityAvg)}%`,
                            }}
                            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                          >
                            <div className="mx-auto h-5 w-0.5 bg-muted-foreground/70" />
                            <span className="mt-1.5 block font-mono text-[9px] tracking-[0.18em] whitespace-nowrap text-muted-foreground uppercase">
                              Community
                            </span>
                          </div>
                        )}

                      {data.viewerScore !== null &&
                        data.viewerScore !== undefined && (
                          <span
                            style={{
                              left: `${scoreToPercent(data.viewerScore)}%`,
                            }}
                            className="absolute top-1/2 z-10 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_12px_var(--color-primary)] ring-2 ring-card"
                          />
                        )}

                      {Array.from(membersByScore.entries()).map(
                        ([score, groupMembers]) => {
                          const displayed = groupMembers.slice(0, 2)
                          const overflow =
                            groupMembers.length - displayed.length
                          return (
                            <Tooltip key={score}>
                              <TooltipTrigger
                                render={
                                  <AvatarGroup
                                    style={{
                                      left: `${scoreToPercent(score)}%`,
                                    }}
                                    className="absolute -top-9 z-20 -translate-x-1/2 -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-card"
                                  >
                                    {displayed.map((m) => (
                                      <Avatar
                                        key={m.user.id}
                                        size="sm"
                                        className="size-7 bg-card"
                                      >
                                        <AvatarImage
                                          src={
                                            m.user.profilePhotoUrl ?? undefined
                                          }
                                          alt={`@${m.user.username}`}
                                        />
                                        <AvatarFallback
                                          className={cn(
                                            "text-[10px] font-bold uppercase",
                                            getAvatarFallbackClass(
                                              m.user.username
                                            )
                                          )}
                                        >
                                          {m.user.username.slice(0, 2)}
                                        </AvatarFallback>
                                      </Avatar>
                                    ))}
                                    {overflow > 0 && (
                                      <AvatarGroupCount className="size-7 bg-secondary font-mono text-[10px] font-bold text-foreground ring-card">
                                        +{overflow}
                                      </AvatarGroupCount>
                                    )}
                                  </AvatarGroup>
                                }
                              />
                              <TooltipContent>
                                <div className="flex flex-col gap-0.5">
                                  {groupMembers.map((m) => (
                                    <span key={m.user.id}>
                                      @{m.user.username} · {m.score}★
                                      {m.matchPercentage !== null &&
                                      m.matchPercentage !== undefined
                                        ? ` · ${m.matchPercentage}% match`
                                        : ""}
                                    </span>
                                  ))}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          )
                        }
                      )}
                    </div>

                    <div className="relative mt-5 h-4 font-mono text-[10px] text-muted-foreground">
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
                  </div>

                  {data.trustPick && (
                    <Link
                      href={
                        data.trustPick.reviewId
                          ? `/reviews/${data.trustPick.reviewId}`
                          : `/users/${data.trustPick.user.username}`
                      }
                      className="group flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/8 px-3.5 py-2.5 text-xs transition-colors hover:border-primary/60 hover:bg-primary/12"
                    >
                      <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
                        Trust Pick
                      </span>
                      <span className="text-foreground/90">
                        <span className="font-semibold text-foreground group-hover:text-primary">
                          @{data.trustPick.user.username}
                        </span>
                        , your closest match ({data.trustPick.matchPercentage}
                        %), gave it{" "}
                        <span className="inline-flex items-center gap-0.5 font-semibold text-foreground">
                          {data.trustPick.score.toFixed(1)}
                          <Star className="size-3 fill-primary text-primary" />
                        </span>
                        .
                      </span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 divide-y divide-border/60 border-t border-border/70 md:grid-cols-2 md:divide-x md:divide-y-0">
                {visibleMembers.map((member, index) => (
                  <div
                    key={member.user.id}
                    className={cn(
                      "flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6",
                      index >= 2 && "md:border-t md:border-border/60"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar size="default" className="size-9 shrink-0">
                        <AvatarImage
                          src={member.user.profilePhotoUrl ?? undefined}
                          alt={`@${member.user.username}`}
                        />
                        <AvatarFallback
                          className={cn(
                            "text-xs font-bold uppercase",
                            getAvatarFallbackClass(member.user.username)
                          )}
                        >
                          {member.user.username.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0">
                        <Link
                          href={`/users/${member.user.username}`}
                          className="block truncate text-sm font-semibold text-foreground transition-colors hover:text-primary"
                        >
                          @{member.user.username}
                        </Link>
                        <span className="mt-0.5 inline-block rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                          {member.matchPercentage !== null &&
                          member.matchPercentage !== undefined
                            ? `${member.matchPercentage}% match`
                            : `${member.commonGamesCount}/3 in common`}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <div className="text-right">
                        <p className="font-heading text-base font-black text-foreground tabular-nums">
                          {member.score.toFixed(1)}
                        </p>
                        {member.deltaVsViewer !== null &&
                          member.deltaVsViewer !== undefined && (
                            <p className="font-mono text-[10px] text-muted-foreground">
                              {formatDeltaVsViewer(member.deltaVsViewer)}
                            </p>
                          )}
                      </div>

                      {member.reviewId && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Link
                                href={`/reviews/${member.reviewId}`}
                                aria-label={`Read @${member.user.username}'s review`}
                                className="flex size-7 items-center justify-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                              >
                                <ArrowUpRight className="size-3.5" />
                              </Link>
                            }
                          />
                          <TooltipContent>Read review</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {data.members.length > 6 && (
                <div className="flex justify-center border-t border-border/60 py-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllMembers((prev) => !prev)}
                    className="gap-1.5 font-mono text-xs uppercase"
                  >
                    {showAllMembers ? (
                      <>
                        <span>Show fewer</span>
                        <ChevronUp className="size-3.5" />
                      </>
                    ) : (
                      <>
                        <span>Show all {data.members.length} ratings</span>
                        <ChevronDown className="size-3.5" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </>
          )}

          {data.outsideCircleSuggestion && (
            <OutsideCircleFooter suggestion={data.outsideCircleSuggestion} />
          )}
        </div>
      </section>
    </TooltipProvider>
  )
}

export default GameCircleSection
