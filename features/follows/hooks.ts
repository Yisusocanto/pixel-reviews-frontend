import { toast } from "@/components/ui/toast"
import { affinityKeys } from "@/features/affinity/hooks"
import {
  followAction,
  getFollowSummaryAction,
  getUserFollowersAction,
  getUserFollowingAction,
  unfollowAction,
} from "@/features/follows/actions"
import { FollowSummary } from "@/features/follows/types"
import { Review, ReviewPagination } from "@/features/reviews/types"
import { UserCursorPagination } from "@/features/users/types"
import {
  InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

export const followKeys = {
  summary: (username: string) => ["followSummary", username] as const,
  followersRoot: ["userFollowers"] as const,
  followers: (username: string) => ["userFollowers", username] as const,
  followingRoot: ["userFollowing"] as const,
  following: (username: string) => ["userFollowing", username] as const,
}

export const useFollowSummary = (
  username: string,
  initialData?: FollowSummary
) => {
  return useQuery({
    queryKey: followKeys.summary(username),
    queryFn: () => getFollowSummaryAction(username),
    initialData,
    enabled: !!username,
  })
}

export const useUserFollowers = (
  username: string,
  initialPage?: UserCursorPagination,
  enabled: boolean = true,
  limit: number = 20
) => {
  return useInfiniteQuery({
    queryKey: followKeys.followers(username),
    queryFn: ({ pageParam }) =>
      getUserFollowersAction(username, pageParam, limit),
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
    enabled: enabled && !!username,
  })
}

export const useUserFollowing = (
  username: string,
  initialPage?: UserCursorPagination,
  enabled: boolean = true,
  limit: number = 20
) => {
  return useInfiniteQuery({
    queryKey: followKeys.following(username),
    queryFn: ({ pageParam }) =>
      getUserFollowingAction(username, pageParam, limit),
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
    enabled: enabled && !!username,
  })
}

interface ToggleFollowVariables {
  targetUsername: string
  isCurrentlyFollowing: boolean
  currentUsername?: string
}

export const useToggleFollow = () => {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: ({
      targetUsername,
      isCurrentlyFollowing,
    }: ToggleFollowVariables) =>
      isCurrentlyFollowing
        ? unfollowAction(targetUsername)
        : followAction(targetUsername),
    onMutate: async ({
      targetUsername,
      isCurrentlyFollowing,
      currentUsername,
    }) => {
      await Promise.all([
        qc.cancelQueries({ queryKey: followKeys.summary(targetUsername) }),
        currentUsername
          ? qc.cancelQueries({ queryKey: followKeys.summary(currentUsername) })
          : Promise.resolve(),
        qc.cancelQueries({ queryKey: followKeys.followersRoot }),
        qc.cancelQueries({ queryKey: followKeys.followingRoot }),
        qc.cancelQueries({ queryKey: ["reviewLikers"] }),
        qc.cancelQueries({ queryKey: ["reviews"] }),
        qc.cancelQueries({ queryKey: ["gameReviews"] }),
        qc.cancelQueries({ queryKey: ["userReviews"] }),
      ])

      const previousTargetSummary = qc.getQueryData<FollowSummary>(
        followKeys.summary(targetUsername)
      )
      const previousCurrentSummary = currentUsername
        ? qc.getQueryData<FollowSummary>(followKeys.summary(currentUsername))
        : undefined
      const previousFollowers = qc.getQueriesData<
        InfiniteData<UserCursorPagination>
      >({
        queryKey: followKeys.followersRoot,
      })
      const previousFollowing = qc.getQueriesData<
        InfiniteData<UserCursorPagination>
      >({
        queryKey: followKeys.followingRoot,
      })
      const previousReviewLikers = qc.getQueriesData<
        InfiniteData<UserCursorPagination>
      >({
        queryKey: ["reviewLikers"],
      })
      const previousReviews = qc.getQueriesData<InfiniteData<ReviewPagination>>(
        {
          queryKey: ["reviews"],
        }
      )
      const previousGameReviews = qc.getQueriesData<
        InfiniteData<ReviewPagination>
      >({
        queryKey: ["gameReviews"],
      })
      const previousUserReviews = qc.getQueriesData<
        InfiniteData<ReviewPagination>
      >({
        queryKey: ["userReviews"],
      })

      const nextFollowing = !isCurrentlyFollowing
      const delta = nextFollowing ? 1 : -1

      qc.setQueryData<FollowSummary>(
        followKeys.summary(targetUsername),
        (old) => {
          if (!old) return old
          return {
            ...old,
            following: nextFollowing,
            totalFollowers: Math.max(0, old.totalFollowers + delta),
          }
        }
      )

      if (currentUsername && currentUsername !== targetUsername) {
        qc.setQueryData<FollowSummary>(
          followKeys.summary(currentUsername),
          (old) => {
            if (!old) return old
            return {
              ...old,
              totalFollowing: Math.max(0, old.totalFollowing + delta),
            }
          }
        )
      }

      const updateUserCursorList = (
        old: InfiniteData<UserCursorPagination> | undefined
      ) => {
        if (!old?.pages) return old
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            users: page.users.map((user) =>
              user.username === targetUsername
                ? { ...user, following: nextFollowing }
                : user
            ),
          })),
        }
      }

      const updateReviewFollow = (review: Review): Review => {
        if (review.user?.username !== targetUsername) return review
        return {
          ...review,
          user: {
            ...review.user,
            following: nextFollowing,
          },
        }
      }

      const updateReviewInfiniteList = (
        old: InfiniteData<ReviewPagination> | undefined
      ) => {
        if (!old?.pages) return old
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            items: page.items.map(updateReviewFollow),
          })),
        }
      }

      qc.setQueriesData<InfiniteData<UserCursorPagination>>(
        { queryKey: followKeys.followersRoot },
        updateUserCursorList
      )
      qc.setQueriesData<InfiniteData<UserCursorPagination>>(
        { queryKey: followKeys.followingRoot },
        updateUserCursorList
      )
      qc.setQueriesData<InfiniteData<UserCursorPagination>>(
        { queryKey: ["reviewLikers"] },
        updateUserCursorList
      )
      qc.setQueriesData<InfiniteData<ReviewPagination>>(
        { queryKey: ["reviews"] },
        updateReviewInfiniteList
      )
      qc.setQueriesData<InfiniteData<ReviewPagination>>(
        { queryKey: ["gameReviews"] },
        updateReviewInfiniteList
      )
      qc.setQueriesData<InfiniteData<ReviewPagination>>(
        { queryKey: ["userReviews"] },
        updateReviewInfiniteList
      )

      return {
        previousTargetSummary,
        previousCurrentSummary,
        previousFollowers,
        previousFollowing,
        previousReviewLikers,
        previousReviews,
        previousGameReviews,
        previousUserReviews,
      }
    },
    onError: (_err, { targetUsername, currentUsername }, context) => {
      if (context?.previousTargetSummary !== undefined) {
        qc.setQueryData(
          followKeys.summary(targetUsername),
          context.previousTargetSummary
        )
      }
      if (currentUsername && context?.previousCurrentSummary !== undefined) {
        qc.setQueryData(
          followKeys.summary(currentUsername),
          context.previousCurrentSummary
        )
      }
      context?.previousFollowers.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      context?.previousFollowing.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      context?.previousReviewLikers.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      context?.previousReviews.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      context?.previousGameReviews.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      context?.previousUserReviews.forEach(([queryKey, data]) => {
        qc.setQueryData(queryKey, data)
      })
      toast.add({
        description: "Failed to update follow status",
        type: "error",
      })
    },
    onSettled: (_data, _error, { targetUsername, currentUsername }) => {
      qc.invalidateQueries({ queryKey: followKeys.summary(targetUsername) })
      if (currentUsername) {
        qc.invalidateQueries({ queryKey: followKeys.summary(currentUsername) })
      }
      qc.invalidateQueries({ queryKey: followKeys.followersRoot })
      qc.invalidateQueries({ queryKey: followKeys.followingRoot })
      qc.invalidateQueries({ queryKey: ["reviewLikers"] })
      qc.invalidateQueries({ queryKey: ["reviews"] })
      qc.invalidateQueries({ queryKey: ["gameReviews"] })
      qc.invalidateQueries({ queryKey: ["userReviews"] })
      qc.invalidateQueries({ queryKey: affinityKeys.all })
    },
  })
}
