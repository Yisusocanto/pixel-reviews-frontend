"use client"

import { Button } from "@/components/ui/button"
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import NotificationItemRow from "@/features/notifications/components/notification-item-row"
import {
  useMarkAllNotificationsRead,
  useNotifications,
  useUnreadNotificationsCount,
} from "@/features/notifications/hooks"
import {
  NotificationCursorPagination,
  UnreadCountResponse,
} from "@/features/notifications/types"
import { cn } from "@/lib/utils"
import { Bell, CheckCheck, Inbox } from "lucide-react"
import { useEffect, useState } from "react"
import { useInView } from "react-intersection-observer"

interface NotificationsInboxViewProps {
  initialNotifications?: NotificationCursorPagination
  initialUnreadCount?: UnreadCountResponse
}

type InboxFilterTab = "all" | "unread"

function NotificationRowSkeleton() {
  return (
    <div className="flex items-start gap-3.5 rounded-xl border border-border/70 bg-card/60 px-4 py-4 sm:px-5">
      <Skeleton className="size-11 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-3/4 max-w-sm" />
        <Skeleton className="h-3.5 w-1/2 max-w-xs" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  )
}

export function NotificationsInboxView({
  initialNotifications,
  initialUnreadCount,
}: NotificationsInboxViewProps) {
  const [filterTab, setFilterTab] = useState<InboxFilterTab>("all")

  const { data: countData } = useUnreadNotificationsCount(
    true,
    initialUnreadCount
  )
  const unreadCount = countData?.unreadCount ?? 0

  const allQuery = useNotifications({
    unreadOnly: false,
    limit: 20,
    enabled: filterTab === "all",
    initialPage: initialNotifications,
  })
  const unreadQuery = useNotifications({
    unreadOnly: true,
    limit: 20,
    enabled: filterTab === "unread",
  })

  const activeQuery = filterTab === "all" ? allQuery : unreadQuery
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = activeQuery
  const notifications =
    activeQuery.data?.pages.flatMap((page) => page.notifications) ?? []

  const { mutate: markAllRead, isPending: isMarkingAll } =
    useMarkAllNotificationsRead()

  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0,
    rootMargin: "300px 0px",
  })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  const allNotifications =
    allQuery.data?.pages.flatMap((page) => page.notifications) ?? []
  const watermarkId = notifications[0]?.id ?? allNotifications[0]?.id

  return (
    <div className="flex flex-1 flex-col">
      <header className="relative isolate overflow-hidden border-b border-border/80 bg-background/60 px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="app-grid pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -top-24 right-[-10%] -z-10 size-80 rounded-full bg-primary/12 blur-[100px]" />

        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-block font-mono text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
                Inbox
              </span>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <h1 className="font-heading text-3xl font-black tracking-tight sm:text-4xl">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary tabular-nums">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Activity from followers, review likes, comments, and moderation.
              </p>
            </div>

            {unreadCount > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isMarkingAll}
                onClick={() => markAllRead(watermarkId)}
                className="w-fit gap-2"
              >
                {isMarkingAll ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <CheckCheck className="size-4 text-primary" />
                )}
                <span>Mark all as read</span>
              </Button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Notification filter"
            className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === "all"}
              onClick={() => setFilterTab("all")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
                filterTab === "all"
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border bg-card/70 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
              )}
            >
              <Bell className="size-3.5" />
              <span>All</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === "unread"}
              onClick={() => setFilterTab("unread")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
                filterTab === "unread"
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border bg-card/70 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
              )}
            >
              <span>Unread</span>
              <span className="font-mono text-xs tabular-nums">
                {unreadCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-8 sm:px-6 lg:px-10">
        {activeQuery.isLoading ? (
          <SkeletonGroup label="Loading notifications" className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, index) => (
              <NotificationRowSkeleton key={index} />
            ))}
          </SkeletonGroup>
        ) : activeQuery.isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card/50 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              Could not load your notifications right now.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => activeQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card/50 px-4 py-20 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-border bg-card">
              <Inbox className="size-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                {filterTab === "unread"
                  ? "No unread notifications"
                  : "No notifications yet"}
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                {filterTab === "unread"
                  ? "You have read everything in your inbox."
                  : "When players follow you, like or comment on your reviews, or moderation updates arrive, you will see them here."}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2.5">
              {notifications.map((notification) => (
                <NotificationItemRow
                  key={notification.id}
                  notification={notification}
                />
              ))}
            </div>

            {isFetchingNextPage && (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground">
                <Spinner className="size-4" />
                <span>Loading older notifications...</span>
              </div>
            )}

            <div ref={loadMoreRef} className="h-2 w-full" aria-hidden="true" />
          </>
        )}
      </main>
    </div>
  )
}

export default NotificationsInboxView
