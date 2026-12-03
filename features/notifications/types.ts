import { User } from "@/features/users/types"

export type NotificationType =
  | "new follower"
  | "review like"
  | "review comment"
  | "moderation verdict"

export type NotificationEntityType = "review" | "like" | "comment" | "follow"

export type NotificationMetadata = Record<string, string>

export interface NotificationItem {
  id: string
  recipientId: string
  actorId?: string | null
  type: NotificationType
  entityType: NotificationEntityType
  entityId?: string | null
  metadataInfo: NotificationMetadata
  readAt?: string | null
  createdAt: string
  dedupeKey?: string | null
  recipient: User
  actor?: User | null
}

export interface NotificationCursorPagination {
  notifications: NotificationItem[]
  nextCursor?: string | null
  hasMore: boolean
}

export interface UnreadCountResponse {
  unreadCount: number
}

export interface ReadAllResponse {
  updatedCount: number
}
