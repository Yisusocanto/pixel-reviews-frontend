import { toast } from "@/components/ui/toast"
import {
  getNotificationsAction,
  getUnreadNotificationsCountAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/features/notifications/actions"
import {
  NotificationCursorPagination,
  UnreadCountResponse,
} from "@/features/notifications/types"
import {
  InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

export const notificationKeys = {
  root: ["notifications"] as const,
  list: (unreadOnly: boolean, limit: number) =>
    ["notifications", "list", unreadOnly, limit] as const,
  unreadCount: ["notifications", "unreadCount"] as const,
}

export const useUnreadNotificationsCount = (
  enabled: boolean,
  initialData?: UnreadCountResponse
) => {
  return useQuery({
    queryKey: notificationKeys.unreadCount,
    queryFn: () => getUnreadNotificationsCountAction(),
    initialData,
    enabled,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })
}

interface UseNotificationsOptions {
  unreadOnly?: boolean
  limit?: number
  enabled?: boolean
  initialPage?: NotificationCursorPagination
}

export const useNotifications = ({
  unreadOnly = false,
  limit = 20,
  enabled = true,
  initialPage,
}: UseNotificationsOptions = {}) => {
  return useInfiniteQuery({
    queryKey: notificationKeys.list(unreadOnly, limit),
    queryFn: ({ pageParam }) =>
      getNotificationsAction(pageParam, limit, unreadOnly),
    initialPageParam: undefined as string | undefined,
    initialData: initialPage
      ? {
          pages: [initialPage],
          pageParams: [undefined],
        }
      : undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore && lastPage.nextCursor
        ? lastPage.nextCursor
        : undefined,
    enabled,
  })
}

export const useMarkNotificationRead = () => {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (notiId: string) => markNotificationReadAction(notiId),
    onMutate: async (notiId) => {
      await Promise.all([
        qc.cancelQueries({ queryKey: notificationKeys.root }),
        qc.cancelQueries({ queryKey: notificationKeys.unreadCount }),
      ])

      const previousLists = qc.getQueriesData<
        InfiniteData<NotificationCursorPagination>
      >({
        queryKey: ["notifications", "list"],
      })
      const previousCount = qc.getQueryData<UnreadCountResponse>(
        notificationKeys.unreadCount
      )

      let wasUnread = false
      const nowIso = new Date().toISOString()

      previousLists.forEach(([queryKey, data]) => {
        if (!data?.pages) return
        const isUnreadOnlyList = queryKey[2] === true

        for (const page of data.pages) {
          const found = page.notifications.find((n) => n.id === notiId)
          if (found && !found.readAt) {
            wasUnread = true
          }
        }

        qc.setQueryData<InfiniteData<NotificationCursorPagination>>(
          queryKey,
          (old) => {
            if (!old?.pages) return old
            return {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                notifications: isUnreadOnlyList
                  ? page.notifications.filter((item) => item.id !== notiId)
                  : page.notifications.map((item) =>
                      item.id === notiId && !item.readAt
                        ? { ...item, readAt: nowIso }
                        : item
                    ),
              })),
            }
          }
        )
      })

      if (wasUnread && previousCount) {
        qc.setQueryData<UnreadCountResponse>(notificationKeys.unreadCount, {
          unreadCount: Math.max(0, previousCount.unreadCount - 1),
        })
      }

      return { previousLists, previousCount }
    },
    onError: (_err, _notiId, context) => {
      context?.previousLists.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      if (context?.previousCount !== undefined) {
        qc.setQueryData(notificationKeys.unreadCount, context.previousCount)
      }
      toast.add({
        description: "Failed to mark notification as read",
        type: "error",
      })
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: notificationKeys.root })
      qc.invalidateQueries({ queryKey: notificationKeys.unreadCount })
    },
  })
}

export const useMarkAllNotificationsRead = () => {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (lastNotiId?: string) =>
      markAllNotificationsReadAction(lastNotiId),
    onMutate: async (lastNotiId) => {
      await Promise.all([
        qc.cancelQueries({ queryKey: notificationKeys.root }),
        qc.cancelQueries({ queryKey: notificationKeys.unreadCount }),
      ])

      const previousLists = qc.getQueriesData<
        InfiniteData<NotificationCursorPagination>
      >({
        queryKey: ["notifications", "list"],
      })
      const previousCount = qc.getQueryData<UnreadCountResponse>(
        notificationKeys.unreadCount
      )

      const nowIso = new Date().toISOString()

      previousLists.forEach(([queryKey]) => {
        const isUnreadOnlyList = queryKey[2] === true

        qc.setQueryData<InfiniteData<NotificationCursorPagination>>(
          queryKey,
          (old) => {
            if (!old?.pages) return old
            return {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                notifications: isUnreadOnlyList
                  ? page.notifications.filter((item) =>
                      lastNotiId ? item.id > lastNotiId : false
                    )
                  : page.notifications.map((item) => {
                      if (item.readAt) return item
                      if (!lastNotiId || item.id <= lastNotiId) {
                        return { ...item, readAt: nowIso }
                      }
                      return item
                    }),
              })),
            }
          }
        )
      })

      if (previousCount) {
        qc.setQueryData<UnreadCountResponse>(notificationKeys.unreadCount, {
          unreadCount: 0,
        })
      }

      return { previousLists, previousCount }
    },
    onSuccess: (res) => {
      if (res.updatedCount > 0) {
        toast.add({
          description: "All notifications marked as read",
          type: "success",
        })
      }
    },
    onError: (_err, _lastNotiId, context) => {
      context?.previousLists.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      if (context?.previousCount !== undefined) {
        qc.setQueryData(notificationKeys.unreadCount, context.previousCount)
      }
      toast.add({
        description: "Failed to mark all notifications as read",
        type: "error",
      })
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: notificationKeys.root })
      qc.invalidateQueries({ queryKey: notificationKeys.unreadCount })
    },
  })
}
