"use client"

import LoginModal from "@/components/auth/login-modal"
import { Button } from "@/components/ui/button"
import { useToggleFollow } from "@/features/follows/hooks"
import { cn } from "@/lib/utils"
import { UserCheck, UserMinus, UserPlus } from "lucide-react"
import { useSession } from "next-auth/react"
import { useState } from "react"

interface FollowButtonProps {
  targetUsername: string
  isFollowing: boolean
  size?: "xs" | "sm" | "default"
  followLabel?: string
  className?: string
}

export function FollowButton({
  targetUsername,
  isFollowing,
  size = "sm",
  followLabel = "Follow",
  className,
}: FollowButtonProps) {
  const { data: session } = useSession()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const { mutate: toggleFollow, isPending } = useToggleFollow()

  const currentUsername = session?.user?.username
  if (currentUsername && currentUsername === targetUsername) {
    return null
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()

    if (!session?.user) {
      setAuthModalOpen(true)
      return
    }

    toggleFollow({
      targetUsername,
      isCurrentlyFollowing: isFollowing,
      currentUsername,
    })
  }

  const iconClass = size === "xs" ? "size-3" : "size-3.5"

  return (
    <>
      <Button
        type="button"
        variant={isFollowing ? "outline" : "primary"}
        size={size}
        disabled={isPending}
        onClick={handleClick}
        className={cn(
          "group/follow-btn transition-colors",
          size === "xs" ? "min-w-21" : "min-w-26",
          isFollowing &&
            "border-border bg-secondary/60 text-foreground hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive",
          className
        )}
      >
        {isFollowing ? (
          <>
            <span className="inline-flex items-center gap-1.5 group-hover/follow-btn:hidden">
              <UserCheck className={iconClass} />
              <span>Following</span>
            </span>
            <span className="hidden items-center gap-1.5 group-hover/follow-btn:inline-flex">
              <UserMinus className={iconClass} />
              <span>Unfollow</span>
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <UserPlus className={iconClass} />
            <span>{followLabel}</span>
          </span>
        )}
      </Button>

      <LoginModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        defaultTab="sign-in"
      />
    </>
  )
}

export default FollowButton
