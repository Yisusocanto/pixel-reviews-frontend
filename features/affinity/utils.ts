import {
  AffinityTier,
  AgreementLevel,
  CircleComparison,
} from "@/features/affinity/types"

export const AFFINITY_TIER_META: Record<
  AffinityTier,
  {
    label: string
    subtitle: string
    textClass: string
    ringClass: string
  }
> = {
  soulmates: {
    label: "Soulmates",
    subtitle: "Practically the same controller.",
    textClass: "text-primary",
    ringClass: "stroke-primary",
  },
  kindred: {
    label: "Kindred Spirits",
    subtitle: "Your shelves overlap more often than not.",
    textClass: "text-primary",
    ringClass: "stroke-primary",
  },
  allies: {
    label: "Taste Allies",
    subtitle: "Solid common ground with a few twists.",
    textClass: "text-amber-400",
    ringClass: "stroke-amber-400",
  },
  rivals: {
    label: "Friendly Rivals",
    subtitle: "Healthy debate whenever scores come up.",
    textClass: "text-violet-400",
    ringClass: "stroke-violet-400",
  },
  opposites: {
    label: "Polar Opposites",
    subtitle: "You play for completely different reasons.",
    textClass: "text-rose-400",
    ringClass: "stroke-rose-400",
  },
}

export function formatDeltaVsViewer(delta: number): string {
  if (delta === 0) return "same as you"
  if (delta > 0) return `+${delta} vs you`
  return `${delta} vs you`
}

export function getComparisonLabel(comparison: CircleComparison): string {
  if (comparison === "higher") return "Higher than the community"
  if (comparison === "lower") return "Lower than the community"
  return "In line with the community"
}

export function getGapLabel(gap: number, agreement: AgreementLevel): string {
  if (agreement === "perfect") return "PERFECT"
  if (agreement === "close") return "CLOSE"
  return `${gap} APART`
}

const AVATAR_FALLBACK_CLASSES = [
  "bg-sky-600 text-white",
  "bg-violet-600 text-white",
  "bg-rose-600 text-white",
  "bg-emerald-600 text-white",
  "bg-amber-600 text-white",
  "bg-indigo-600 text-white",
  "bg-teal-600 text-white",
  "bg-fuchsia-600 text-white",
]

export function getAvatarFallbackClass(username: string): string {
  let hash = 0
  for (let i = 0; i < username.length; i += 1) {
    hash = (hash * 31 + username.charCodeAt(i)) >>> 0
  }
  return AVATAR_FALLBACK_CLASSES[hash % AVATAR_FALLBACK_CLASSES.length]
}
