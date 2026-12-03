import { NotificationItem } from "@/features/notifications/types"

export type NotificationPresentationKind =
  | "follower"
  | "like"
  | "comment"
  | "moderation_approved"
  | "moderation_rejected"

export interface NotificationPresentation {
  href: string
  actorHref?: string
  actorLabel: string
  headline: string
  contextText?: string
  quoteText?: string
  kind: NotificationPresentationKind
}

export function getNotificationPresentation(
  noti: NotificationItem
): NotificationPresentation {
  const rawActorUsername =
    noti.actor?.username || noti.metadataInfo?.actorUsername
  const actorUsername = rawActorUsername || "someone"
  const actorHref = rawActorUsername ? `/users/${rawActorUsername}` : undefined
  const actorLabel = `@${actorUsername}`
  const reviewId = noti.metadataInfo?.reviewId
  const reviewTitle = noti.metadataInfo?.reviewTitle?.trim()
  const gameTitle = noti.metadataInfo?.gameTitle?.trim()
  const commentSnippet = noti.metadataInfo?.comment?.trim()
  const verdict = noti.metadataInfo?.verdict
  const reason = noti.metadataInfo?.reason?.trim()

  switch (noti.type) {
    case "new follower":
      return {
        href: `/users/${actorUsername}`,
        actorHref,
        actorLabel,
        headline: "started following you",
        kind: "follower",
      }

    case "review like": {
      const targetId = noti.entityId || reviewId
      const contextParts = [gameTitle, reviewTitle].filter(Boolean)
      return {
        href: targetId ? `/reviews/${targetId}` : "/feed",
        actorHref,
        actorLabel,
        headline: "liked your review",
        contextText:
          contextParts.length > 0 ? contextParts.join(" · ") : undefined,
        kind: "like",
      }
    }

    case "review comment": {
      const contextParts = [gameTitle, reviewTitle].filter(Boolean)
      return {
        href: reviewId ? `/reviews/${reviewId}` : "/feed",
        actorHref,
        actorLabel,
        headline: "commented on your review",
        contextText:
          contextParts.length > 0 ? contextParts.join(" · ") : undefined,
        quoteText: commentSnippet || undefined,
        kind: "comment",
      }
    }

    case "moderation verdict": {
      const targetReviewId =
        reviewId || (noti.entityType === "review" ? noti.entityId : undefined)
      const isApproved = verdict === "approved"
      const targetLabel =
        noti.entityType === "comment" ? "your comment" : "your review"
      const contextParts = [gameTitle, reviewTitle].filter(Boolean)

      return {
        href: targetReviewId ? `/reviews/${targetReviewId}` : "/feed",
        actorLabel: "Moderation",
        headline: isApproved
          ? `approved ${targetLabel}`
          : `flagged or rejected ${targetLabel}`,
        contextText:
          contextParts.length > 0 ? contextParts.join(" · ") : undefined,
        quoteText: reason ? `Reason: ${reason}` : commentSnippet || undefined,
        kind: isApproved ? "moderation_approved" : "moderation_rejected",
      }
    }
  }
}
