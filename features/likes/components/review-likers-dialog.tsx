"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge-2"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import FollowButton from "@/features/follows/components/follow-button"
import { useReviewLikers } from "@/features/likes/hooks"
import { Heart } from "lucide-react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { useEffect } from "react"
import { useInView } from "react-intersection-observer"

interface ReviewLikersDialogProps {
  reviewId: string
  likesCount: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ReviewLikersDialog({
  reviewId,
  likesCount,
  open,
  onOpenChange,
}: ReviewLikersDialogProps) {
  const { data: session } = useSession()
  const currentUsername = session?.user?.username

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useReviewLikers(reviewId, open)

  const likers = data?.pages.flatMap((page) => page.users) ?? []

  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0,
    rootMargin: "150px 0px",
  })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage && open) {
      fetchNextPage()
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage, open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85dvh] flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-popover p-4 sm:max-w-md sm:p-5">
        <DialogHeader className="min-w-0 pr-8">
          <div className="flex items-center gap-2">
            <DialogTitle className="font-heading text-lg font-bold tracking-tight">
              Likes
            </DialogTitle>
            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-rose-400 tabular-nums">
              {likesCount}
            </span>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Players who liked this review.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-90 max-h-[60dvh] w-full min-w-0">
          {isLoading ? (
            <SkeletonGroup
              label="Loading likes"
              className="flex w-full min-w-0 flex-col gap-2.5 py-1 pr-3"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  key={index}
                  className="flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-border/60 bg-card/50 p-2.5 sm:gap-3 sm:p-3"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <Skeleton className="size-9 shrink-0 rounded-full sm:size-10" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <Skeleton className="h-4 w-24 max-w-full sm:w-28" />
                      <Skeleton className="h-3 w-16 max-w-full" />
                    </div>
                  </div>
                  <Skeleton className="h-7 w-20 shrink-0 rounded-md sm:w-24" />
                </div>
              ))}
            </SkeletonGroup>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 pr-3 text-center">
              <p className="text-sm text-muted-foreground">
                Could not load likes right now.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
              >
                Try again
              </Button>
            </div>
          ) : likers.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 pr-3 text-center">
              <div className="flex size-11 items-center justify-center rounded-full border border-border bg-card">
                <Heart className="size-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                No likes on this review yet.
              </p>
            </div>
          ) : (
            <div className="flex w-full min-w-0 flex-col gap-2 py-1 pr-3">
              {likers.map((user) => {
                const isSelf = currentUsername === user.username

                return (
                  <div
                    key={user.id}
                    className="flex w-full min-w-0 items-center justify-between gap-2 overflow-hidden rounded-xl border border-border/70 bg-card/60 px-2.5 py-2.5 transition-colors hover:border-border hover:bg-card sm:gap-3 sm:px-3"
                  >
                    <Link
                      href={`/users/${user.username}`}
                      onClick={() => onOpenChange(false)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden sm:gap-3"
                    >
                      <Avatar className="size-9 shrink-0 sm:size-10">
                        <AvatarImage
                          src={user.profilePhotoUrl ?? undefined}
                          alt={`@${user.username}'s profile photo`}
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-secondary text-xs font-bold uppercase">
                          {user.username.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-sm font-semibold text-foreground transition-colors hover:text-primary">
                          @{user.username}
                        </p>
                        {user.followsYou && !isSelf && (
                          <Badge
                            variant="outline"
                            size="xs"
                            className="mt-1 max-w-full truncate"
                          >
                            Follows you
                          </Badge>
                        )}
                      </div>
                    </Link>

                    <FollowButton
                      targetUsername={user.username}
                      isFollowing={user.following}
                      size="sm"
                      className="min-w-22 shrink-0 px-2 sm:min-w-26 sm:px-2.5"
                    />
                  </div>
                )
              })}

              {isFetchingNextPage && (
                <div className="flex items-center justify-center gap-2 py-3 text-xs text-muted-foreground">
                  <Spinner className="size-3.5" />
                  <span>Loading more...</span>
                </div>
              )}

              <div
                ref={loadMoreRef}
                className="h-2 w-full"
                aria-hidden="true"
              />
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default ReviewLikersDialog
