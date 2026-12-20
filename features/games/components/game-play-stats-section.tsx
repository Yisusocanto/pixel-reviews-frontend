import {
  formatAvgHours,
  getCompletionSummary,
  hasGamePlayStats,
} from "@/features/games/play-stats"
import { GamePlayDetailsStats } from "@/features/games/types"
import { COMPLETION_STATUS_ICONS } from "@/features/reviews/components/review-play-details"
import { COMPLETION_STATUS_META } from "@/features/reviews/play-details"
import { CompletionStatus } from "@/features/reviews/types"
import { cn } from "@/lib/utils"
import { CheckCircle2, Clock, Gamepad2, RotateCcw, Trophy } from "lucide-react"
import Link from "next/link"

const STATUS_BAR_CLASS: Record<CompletionStatus, string> = {
  completed: "bg-emerald-500",
  platinum: "bg-amber-400",
  playing: "bg-sky-500",
  dropped: "bg-rose-500",
}

const STATUS_ICON_CLASS: Record<CompletionStatus, string> = {
  completed: "text-emerald-700 dark:text-emerald-400",
  platinum: "text-amber-700 dark:text-amber-300",
  playing: "text-sky-700 dark:text-sky-400",
  dropped: "text-rose-700 dark:text-rose-400",
}

const MAX_VISIBLE_PLATFORMS = 5

interface GamePlayStatsSectionProps {
  playDetails?: GamePlayDetailsStats
  className?: string
}

function GamePlayStatsSection({
  playDetails,
  className,
}: GamePlayStatsSectionProps) {
  if (!hasGamePlayStats(playDetails)) return null

  const { hours, completion, platforms, replays } = playDetails
  const showTopRow = hours.sampleSize > 0 || replays.count > 0
  const showBottomRow = completion.total > 0 || platforms.total > 0
  const completionSummary = getCompletionSummary(completion)
  const visiblePlatforms = platforms.breakdown.slice(0, MAX_VISIBLE_PLATFORMS)
  const extraPlatformsCount =
    platforms.breakdown.length - visiblePlatforms.length

  const metricTiles = [
    hours.avg != null ? "avg" : null,
    hours.avgCompleted != null ? "completed" : null,
    hours.avgPlatinum != null ? "platinum" : null,
    replays.count > 0 ? "replays" : null,
  ].filter(Boolean).length

  const metricsGridClass =
    metricTiles >= 4
      ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      : metricTiles === 3
        ? "grid grid-cols-1 gap-3 sm:grid-cols-3"
        : metricTiles === 2
          ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
          : "grid grid-cols-1 gap-3"

  return (
    <section
      id="community-play-data"
      className={cn("scroll-mt-20", className)}
    >
      <h2 className="mb-4 font-mono text-xs font-semibold tracking-[0.22em] text-primary uppercase">
        Community Play Data
      </h2>

      <div className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
        {showTopRow && (
          <div className={metricsGridClass}>
            {hours.avg != null && (
              <div className="flex flex-col justify-between gap-2 rounded-lg border border-border/80 bg-secondary/35 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  <Clock className="size-3.5 text-primary" />
                  <span>Avg Playtime</span>
                </div>
                <span className="font-heading text-3xl leading-none font-black text-foreground tabular-nums">
                  {formatAvgHours(hours.avg)}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {`Based on ${hours.sampleSize} ${hours.sampleSize === 1 ? "player" : "players"}`}
                </span>
              </div>
            )}

            {hours.avgCompleted != null && (
              <div className="flex flex-col justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                  <CheckCircle2 className="size-3.5" />
                  <span>Completed</span>
                </div>
                <span className="font-heading text-2xl leading-none font-black text-foreground tabular-nums">
                  {formatAvgHours(hours.avgCompleted)}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Main playthroughs
                </span>
              </div>
            )}

            {hours.avgPlatinum != null && (
              <div className="flex flex-col justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/5 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-amber-700 uppercase dark:text-amber-300">
                  <Trophy className="size-3.5" />
                  <span>100% / Platinum</span>
                </div>
                <span className="font-heading text-2xl leading-none font-black text-foreground tabular-nums">
                  {formatAvgHours(hours.avgPlatinum)}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Completionist runs
                </span>
              </div>
            )}

            {replays.count > 0 && (
              <div className="flex flex-col justify-between gap-2 rounded-lg border border-primary/25 bg-primary/5 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-primary uppercase">
                  <RotateCcw className="size-3.5" />
                  <span>Replay Rate</span>
                </div>
                <span className="font-heading text-2xl leading-none font-black text-foreground tabular-nums">
                  {`${replays.percentage}%`}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {`${replays.count} ${replays.count === 1 ? "player" : "players"} replaying`}
                </span>
              </div>
            )}
          </div>
        )}

        {showBottomRow && (
          <div
            className={cn(
              showTopRow && "border-t border-border/60 pt-6",
              completion.total > 0 && platforms.total > 0
                ? "grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8"
                : "grid grid-cols-1 gap-6"
            )}
          >
            {completion.total > 0 && (
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      Play Status
                    </h3>
                    {completionSummary.finishedCount > 0 && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {`${completionSummary.finishedPercentage}% finished`}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {`${completion.total} logged`}
                  </span>
                </div>

                <div
                  role="img"
                  aria-label="Community play status distribution"
                  className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-secondary"
                >
                  {completion.breakdown
                    .filter((item) => item.count > 0)
                    .map((item) => (
                      <div
                        key={item.status}
                        className={cn(
                          "h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full",
                          STATUS_BAR_CLASS[item.status]
                        )}
                        style={{ width: `${item.percentage}%` }}
                      />
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {completion.breakdown.map((item) => {
                    const meta = COMPLETION_STATUS_META[item.status]
                    const Icon = COMPLETION_STATUS_ICONS[item.status]
                    const isEmpty = item.count === 0
                    return (
                      <div
                        key={item.status}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-secondary/25 px-2.5 py-2",
                          isEmpty && "opacity-50"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          <Icon
                            className={cn(
                              "size-3.5 shrink-0",
                              STATUS_ICON_CLASS[item.status]
                            )}
                          />
                          <span className="truncate text-xs font-medium text-foreground">
                            {meta.shortLabel}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                          {`${item.percentage}% (${item.count})`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {platforms.total > 0 && (
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Gamepad2 className="size-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">
                      Played On
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {`${platforms.total} logged`}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {visiblePlatforms.map((platform, index) => (
                    <Link
                      key={platform.id}
                      href={`/games/platform/${platform.slug}`}
                      className="group block space-y-1"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-medium text-foreground/90 transition-colors group-hover:text-primary">
                          {platform.name}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                          {`${platform.percentage}% · ${platform.count}`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            index === 0 ? "bg-primary" : "bg-primary/65"
                          )}
                          style={{
                            width: `${Math.max(platform.percentage, 3)}%`,
                          }}
                        />
                      </div>
                    </Link>
                  ))}
                  {extraPlatformsCount > 0 && (
                    <p className="pt-0.5 font-mono text-[11px] text-muted-foreground">
                      {`+${extraPlatformsCount} more ${extraPlatformsCount === 1 ? "platform" : "platforms"}`}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export { GamePlayStatsSection }
export default GamePlayStatsSection
