import {
  COMPLETION_STATUS_META,
  formatHoursPlayed,
  hasReviewPlayDetails,
} from "@/features/reviews/play-details"
import { CompletionStatus, Review } from "@/features/reviews/types"
import { cn } from "@/lib/utils"
import {
  CheckCircle2,
  CirclePlay,
  Clock,
  Gamepad2,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export const COMPLETION_STATUS_ICONS: Record<CompletionStatus, LucideIcon> = {
  completed: CheckCircle2,
  playing: CirclePlay,
  platinum: Trophy,
  dropped: XCircle,
}

interface ReviewPlayDetailsProps {
  review: Pick<
    Review,
    "platform" | "hoursPlayed" | "completionStatus" | "isReplay"
  >
  size?: "sm" | "md"
  className?: string
}

export function ReviewPlayDetails({
  review,
  size = "sm",
  className,
}: ReviewPlayDetailsProps) {
  if (!hasReviewPlayDetails(review)) return null

  const statusMeta = review.completionStatus
    ? COMPLETION_STATUS_META[review.completionStatus]
    : null
  const StatusIcon = review.completionStatus
    ? COMPLETION_STATUS_ICONS[review.completionStatus]
    : null

  const chipClass =
    size === "md"
      ? "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium"
      : "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium"

  const iconClass = size === "md" ? "size-3.5 shrink-0" : "size-3 shrink-0"

  return (
    <div
      role="list"
      aria-label="Play details"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      {statusMeta && StatusIcon && (
        <span
          role="listitem"
          className={cn(chipClass, statusMeta.badgeClass)}
        >
          <StatusIcon className={iconClass} />
          <span>{statusMeta.label}</span>
        </span>
      )}
      {review.platform?.name && (
        <span
          role="listitem"
          className={cn(
            chipClass,
            "border-border/80 bg-secondary/70 text-foreground/90"
          )}
        >
          <Gamepad2 className={cn(iconClass, "text-muted-foreground")} />
          <span>{review.platform.name}</span>
        </span>
      )}
      {review.hoursPlayed != null && (
        <span
          role="listitem"
          className={cn(
            chipClass,
            "border-border/80 bg-secondary/70 font-mono text-foreground/90"
          )}
        >
          <Clock className={cn(iconClass, "text-muted-foreground")} />
          <span>{formatHoursPlayed(review.hoursPlayed)}</span>
        </span>
      )}
      {review.isReplay && (
        <span
          role="listitem"
          className={cn(
            chipClass,
            "border-primary/35 bg-primary/10 text-primary"
          )}
        >
          <RotateCcw className={iconClass} />
          <span>Replay</span>
        </span>
      )}
    </div>
  )
}

export default ReviewPlayDetails
