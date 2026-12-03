"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useMarkNotificationRead } from "@/features/notifications/hooks"
import { NotificationItem } from "@/features/notifications/types"
import {
  getNotificationPresentation,
  NotificationPresentationKind,
} from "@/features/notifications/utils"
import { formatTimeAgo } from "@/lib/format-time"
import { cn } from "@/lib/utils"
import {
  Check,
  Heart,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from "lucide-react"
import Link from "next/link"

interface NotificationItemRowProps {
  notification: NotificationItem
  compact?: boolean
  onNavigate?: () => void
}

const KIND_BADGE_MAP: Record<
  NotificationPresentationKind,
  { icon: typeof UserPlus; badgeClass: string; systemBgClass: string }
> = {
  follower: {
    icon: UserPlus,
    badgeClass: "bg-primary text-primary-foreground",
    systemBgClass: "bg-primary/15 text-primary border-primary/30",
  },
  like: {
    icon: Heart,
    badgeClass: "bg-rose-500 text-white",
    systemBgClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  comment: {
    icon: MessageSquare,
    badgeClass: "bg-sky-500 text-white",
    systemBgClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  moderation_approved: {
    icon: ShieldCheck,
    badgeClass: "bg-emerald-500 text-white",
    systemBgClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  moderation_rejected: {
    icon: ShieldAlert,
    badgeClass: "bg-amber-500 text-zinc-950",
    systemBgClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
}

export function NotificationItemRow({
  notification,
  compact = false,
  onNavigate,
}: NotificationItemRowProps) {
  const { mutate: markRead, isPending } = useMarkNotificationRead()
  const presentation = getNotificationPresentation(notification)
  const isUnread = !notification.readAt
  const visual = KIND_BADGE_MAP[presentation.kind]
  const KindIcon = visual.icon
  const isSystemModeration = notification.type === "moderation verdict"

  const handleOpen = () => {
    if (isUnread) {
      markRead(notification.id)
    }
    onNavigate?.()
  }

  const handleMarkReadClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    if (isUnread) {
      markRead(notification.id)
    }
  }

  const avatarContent = (
    <>
      {isSystemModeration ? (
        <div
          className={cn(
            "flex items-center justify-center rounded-full border",
            compact ? "size-9" : "size-11",
            visual.systemBgClass
          )}
        >
          <KindIcon className={compact ? "size-4" : "size-5"} />
        </div>
      ) : (
        <Avatar className={compact ? "size-9" : "size-11"}>
          <AvatarImage
            src={notification.actor?.profilePhotoUrl ?? undefined}
            alt={`${presentation.actorLabel}'s profile photo`}
            className="object-cover"
          />
          <AvatarFallback className="bg-secondary text-xs font-bold uppercase">
            {(notification.actor?.username ?? "PR").slice(0, 2)}
          </AvatarFallback>
        </Avatar>
      )}

      {!isSystemModeration && (
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 flex items-center justify-center rounded-full ring-2 ring-background",
            compact ? "size-4" : "size-5",
            visual.badgeClass
          )}
        >
          <KindIcon className={compact ? "size-2.5" : "size-3"} />
        </span>
      )}
    </>
  )

  return (
    <div
      className={cn(
        "group relative flex items-start gap-3 transition-colors",
        compact
          ? "rounded-xl px-3 py-2.5"
          : "rounded-xl border px-4 py-3.5 shadow-xs sm:px-5 sm:py-4",
        isUnread
          ? compact
            ? "bg-primary/8 hover:bg-primary/12"
            : "border-primary/30 bg-primary/6 hover:border-primary/45 hover:bg-primary/9"
          : compact
            ? "hover:bg-accent/60"
            : "border-border/80 bg-card hover:border-foreground/20"
      )}
    >
      <Link
        href={presentation.href}
        onClick={handleOpen}
        aria-label={`${presentation.actorLabel} ${presentation.headline}`}
        className="absolute inset-0 z-0 rounded-[inherit] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      />

      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        {!isSystemModeration && presentation.actorHref ? (
          <Link
            href={presentation.actorHref}
            onClick={handleOpen}
            className="relative z-10 shrink-0 rounded-full transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {avatarContent}
          </Link>
        ) : (
          <div className="pointer-events-none relative shrink-0">
            {avatarContent}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "leading-snug text-foreground/90",
              compact ? "text-xs" : "text-sm"
            )}
          >
            {!isSystemModeration && presentation.actorHref ? (
              <Link
                href={presentation.actorHref}
                onClick={handleOpen}
                className="relative z-10 font-mono font-semibold text-foreground transition-colors hover:text-primary hover:underline"
              >
                {presentation.actorLabel}
              </Link>
            ) : (
              <span className="font-mono font-semibold text-foreground">
                {presentation.actorLabel}
              </span>
            )}{" "}
            <span className="text-muted-foreground">
              {presentation.headline}
            </span>
          </p>

          {presentation.contextText && (
            <p
              className={cn(
                "mt-1 truncate font-medium text-primary/90",
                compact ? "text-[11px]" : "text-xs"
              )}
            >
              {presentation.contextText}
            </p>
          )}

          {presentation.quoteText && (
            <p
              className={cn(
                "mt-1.5 line-clamp-2 rounded-md border border-border/60 bg-background/60 px-2.5 py-1.5 text-muted-foreground",
                compact ? "text-[11px]" : "text-xs"
              )}
            >
              {presentation.quoteText}
            </p>
          )}

          <time
            dateTime={notification.createdAt}
            className={cn(
              "mt-1.5 block font-mono tracking-wider text-muted-foreground/80",
              compact ? "text-[10px]" : "text-[11px]"
            )}
          >
            {formatTimeAgo(notification.createdAt)}
          </time>
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-1.5 pt-0.5">
        {isUnread && (
          <>
            {!compact && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={isPending}
                aria-label="Mark as read"
                title="Mark as read"
                onClick={handleMarkReadClick}
                className="opacity-70 transition-opacity hover:bg-primary/15 hover:text-primary group-hover:opacity-100"
              >
                <Check className="size-3.5" />
              </Button>
            )}
            <span
              className="size-2 shrink-0 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary)]"
              aria-label="Unread"
            />
          </>
        )}
      </div>
    </div>
  )
}

export default NotificationItemRow
