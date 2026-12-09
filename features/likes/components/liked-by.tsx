"use client"

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar"
import ReviewLikersDialog from "@/features/likes/components/review-likers-dialog"
import { User } from "@/features/users/types"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface LikedByProps {
  reviewId: string
  likesCount: number
  previewLikers?: User[]
  likedByUser?: boolean
  className?: string
}

function LikedBy({
  reviewId,
  likesCount,
  previewLikers = [],
  likedByUser = false,
  className,
}: LikedByProps) {
  const [dialogOpen, setDialogOpen] = useState(false)

  if (likesCount <= 0) {
    return null
  }

  const visibleLikers = previewLikers.slice(0, 2)
  const firstLiker = visibleLikers[0]
  const secondLiker = visibleLikers[1]

  const renderSummaryText = () => {
    if (visibleLikers.length === 0) {
      if (likedByUser && likesCount === 1) {
        return (
          <span>
            Liked by{" "}
            <strong className="font-semibold text-foreground">you</strong>
          </span>
        )
      }
      if (likedByUser && likesCount > 1) {
        const others = likesCount - 1
        return (
          <span>
            Liked by{" "}
            <strong className="font-semibold text-foreground">you</strong> and{" "}
            <strong className="font-semibold text-foreground">
              {others} {others === 1 ? "other" : "others"}
            </strong>
          </span>
        )
      }
      return (
        <span>
          <strong className="font-semibold text-foreground">
            {likesCount}
          </strong>{" "}
          {likesCount === 1 ? "like" : "likes"}
        </span>
      )
    }

    if (likedByUser) {
      if (likesCount === 2) {
        return (
          <span>
            Liked by{" "}
            <strong className="font-semibold text-foreground">you</strong> and{" "}
            <strong className="font-mono font-semibold text-foreground">
              @{firstLiker.username}
            </strong>
          </span>
        )
      }
      const others = Math.max(1, likesCount - 2)
      return (
        <span>
          Liked by{" "}
          <strong className="font-semibold text-foreground">you</strong>,{" "}
          <strong className="font-mono font-semibold text-foreground">
            @{firstLiker.username}
          </strong>{" "}
          and{" "}
          <strong className="font-semibold text-foreground">
            {others} {others === 1 ? "other" : "others"}
          </strong>
        </span>
      )
    }

    if (likesCount === 1) {
      return (
        <span>
          Liked by{" "}
          <strong className="font-mono font-semibold text-foreground">
            @{firstLiker.username}
          </strong>
        </span>
      )
    }

    if (likesCount === 2 && secondLiker) {
      return (
        <span>
          Liked by{" "}
          <strong className="font-mono font-semibold text-foreground">
            @{firstLiker.username}
          </strong>{" "}
          and{" "}
          <strong className="font-mono font-semibold text-foreground">
            @{secondLiker.username}
          </strong>
        </span>
      )
    }

    if (secondLiker) {
      const others = Math.max(1, likesCount - 2)
      return (
        <span>
          Liked by{" "}
          <strong className="font-mono font-semibold text-foreground">
            @{firstLiker.username}
          </strong>
          ,{" "}
          <strong className="font-mono font-semibold text-foreground">
            @{secondLiker.username}
          </strong>{" "}
          and{" "}
          <strong className="font-semibold text-foreground">
            {others} {others === 1 ? "other" : "others"}
          </strong>
        </span>
      )
    }

    const others = Math.max(1, likesCount - 1)
    return (
      <span>
        Liked by{" "}
        <strong className="font-mono font-semibold text-foreground">
          @{firstLiker.username}
        </strong>{" "}
        and{" "}
        <strong className="font-semibold text-foreground">
          {others} {others === 1 ? "other" : "others"}
        </strong>
      </span>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        className={cn(
          "group inline-flex cursor-pointer items-center gap-2 rounded-md py-0.5 text-left text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          className
        )}
      >
        {visibleLikers.length > 0 && (
          <AvatarGroup>
            {visibleLikers.map((user) => (
              <Avatar key={user.id} size="sm">
                <AvatarImage
                  src={user.profilePhotoUrl ?? undefined}
                  alt={`@${user.username} profile picture`}
                />
                <AvatarFallback className="text-[10px] font-bold uppercase">
                  {user.username.slice(0, 2)}
                </AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        )}
        <span className="transition-colors group-hover:underline">
          {renderSummaryText()}
        </span>
      </button>

      <ReviewLikersDialog
        reviewId={reviewId}
        likesCount={likesCount}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  )
}

export default LikedBy
