"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import NotificationItemRow from "@/features/notifications/components/notification-item-row"
import {
  useMarkAllNotificationsRead,
  useNotifications,
  useUnreadNotificationsCount,
} from "@/features/notifications/hooks"
import { ArrowRight, Bell, CheckCheck, Inbox } from "lucide-react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { useState } from "react"

export function NotificationsBell() {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const isAuthenticated = Boolean(session?.user)

  const { data: countData } = useUnreadNotificationsCount(isAuthenticated)
  const unreadCount = countData?.unreadCount ?? 0

  const {
    data: previewData,
    isLoading,
    isError,
    refetch,
  } = useNotifications({
    limit: 8,
    enabled: open && isAuthenticated,
  })

  const { mutate: markAllRead, isPending: isMarkingAll } =
    useMarkAllNotificationsRead()

  if (!isAuthenticated) {
    return null
  }

  const notifications =
    previewData?.pages.flatMap((page) => page.notifications) ?? []
  const latestId = notifications[0]?.id

  const handleMarkAll = () => {
    markAllRead(latestId)
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} unread)`
                : "Notifications"
            }
            className="relative"
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] leading-none font-bold text-primary-foreground shadow-sm">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Button>
        }
      />

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[340px] max-w-[calc(100vw-1rem)] rounded-2xl border border-border/80 bg-popover/95 p-0 shadow-2xl sm:w-[400px]"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="font-heading text-sm font-bold tracking-tight">
              Notifications
            </span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary tabular-nums">
                {unreadCount}
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={isMarkingAll}
              onClick={handleMarkAll}
              className="gap-1 text-xs text-muted-foreground hover:text-primary"
            >
              <CheckCheck className="size-3.5" />
              <span>Mark all read</span>
            </Button>
          )}
        </div>

        <Separator className="opacity-60" />

        <ScrollArea className="h-[340px]">
          <div className="flex flex-col gap-1 p-2">
            {isLoading ? (
              Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 rounded-xl px-3 py-2.5"
                >
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-3.5 w-4/5" />
                    <Skeleton className="h-3 w-2/5" />
                  </div>
                </div>
              ))
            ) : isError ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <p className="text-xs text-muted-foreground">
                  Could not load notifications.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
                <div className="flex size-10 items-center justify-center rounded-full border border-border bg-card">
                  <Inbox className="size-4 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium text-foreground">
                  You&apos;re all caught up
                </p>
                <p className="max-w-[220px] text-[11px] text-muted-foreground">
                  Likes, comments, new followers, and moderation updates will
                  appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <NotificationItemRow
                  key={notification.id}
                  notification={notification}
                  compact
                  onNavigate={() => setOpen(false)}
                />
              ))
            )}
          </div>
        </ScrollArea>

        <Separator className="opacity-60" />

        <div className="p-2">
          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
          >
            <span>View full inbox</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default NotificationsBell
