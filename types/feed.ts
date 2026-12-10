export type FeedType = "community" | "following"

export const DEFAULT_FEED_TYPE: FeedType = "community"

export function parseFeedType(
  value: string | string[] | null | undefined
): FeedType {
  const normalized = Array.isArray(value) ? value[0] : value
  return normalized === "following" ? "following" : DEFAULT_FEED_TYPE
}
