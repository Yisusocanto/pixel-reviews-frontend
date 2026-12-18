import { CompletionStatus, Review } from "@/features/reviews/types"

export const MAX_HOURS_PLAYED = 100000

export const COMPLETION_STATUS_ORDER: CompletionStatus[] = [
  "completed",
  "playing",
  "platinum",
  "dropped",
]

export const COMPLETION_STATUS_META: Record<
  CompletionStatus,
  {
    label: string
    shortLabel: string
    badgeClass: string
    activeButtonClass: string
  }
> = {
  completed: {
    label: "Completed",
    shortLabel: "Completed",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    activeButtonClass:
      "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300",
  },
  playing: {
    label: "Playing",
    shortLabel: "Playing",
    badgeClass:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
    activeButtonClass:
      "border-sky-500/50 bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300",
  },
  platinum: {
    label: "100% / Platinum",
    shortLabel: "100%",
    badgeClass:
      "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300",
    activeButtonClass:
      "border-amber-500/50 bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300",
  },
  dropped: {
    label: "Dropped",
    shortLabel: "Dropped",
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400",
    activeButtonClass:
      "border-rose-500/50 bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/30 dark:text-rose-300",
  },
}

export function hasReviewPlayDetails(
  review: Pick<
    Review,
    "platform" | "hoursPlayed" | "completionStatus" | "isReplay"
  >
): boolean {
  return Boolean(
    review.completionStatus ||
    review.platform ||
    review.hoursPlayed != null ||
    review.isReplay
  )
}

export function countActivePlayDetails(details: {
  platformId?: string | null
  hoursPlayed?: string | number | null
  completionStatus?: CompletionStatus | null
  isReplay?: boolean
}): number {
  let count = 0
  if (details.completionStatus) count += 1
  if (details.platformId) count += 1
  if (
    details.hoursPlayed !== undefined &&
    details.hoursPlayed !== null &&
    (typeof details.hoursPlayed === "number" ||
      details.hoursPlayed.trim() !== "")
  ) {
    count += 1
  }
  if (details.isReplay) count += 1
  return count
}

export function parseHoursPlayedInput(raw: string | undefined): number | null {
  if (raw === undefined) return null
  const trimmed = raw.trim()
  if (trimmed === "") return null
  if (!/^\d+$/.test(trimmed)) return NaN
  return Number(trimmed)
}

export function isValidHoursPlayedInput(raw: string | undefined): boolean {
  const parsed = parseHoursPlayedInput(raw)
  if (parsed === null) return true
  return Number.isInteger(parsed) && parsed >= 0 && parsed <= MAX_HOURS_PLAYED
}

export function formatHoursPlayed(hours: number): string {
  return `${hours.toLocaleString("en-US")}h`
}
