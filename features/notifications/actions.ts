"use server"

import {
  NotificationCursorPagination,
  NotificationItem,
  ReadAllResponse,
  UnreadCountResponse,
} from "@/features/notifications/types"
import { apiClient } from "@/lib/api/client"

export async function getNotificationsAction(
  cursor?: string,
  limit: number = 20,
  unreadOnly: boolean = false
) {
  return apiClient.get<NotificationCursorPagination>("/notifications", {
    params: {
      cursor,
      limit,
      unread_only: unreadOnly,
    },
  })
}

export async function getUnreadNotificationsCountAction() {
  return apiClient.get<UnreadCountResponse>("/notifications/unread-count")
}

export async function markNotificationReadAction(notiId: string) {
  return apiClient.patch<NotificationItem>(`/notifications/${notiId}/read`)
}

export async function markAllNotificationsReadAction(lastNotiId?: string) {
  return apiClient.patch<ReadAllResponse, { lastNotiId: string } | undefined>(
    "/notifications/read-all",
    lastNotiId ? { lastNotiId } : undefined
  )
}
