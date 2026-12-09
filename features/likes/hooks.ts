import { getReviewLikersAction } from "@/features/likes/actions"
import { useInfiniteQuery } from "@tanstack/react-query"

export const likeKeys = {
  root: ["reviewLikers"] as const,
  byReview: (reviewId: string) => ["reviewLikers", reviewId] as const,
}

export const useReviewLikers = (
  reviewId: string,
  enabled: boolean = true,
  limit: number = 20
) => {
  return useInfiniteQuery({
    queryKey: likeKeys.byReview(reviewId),
    queryFn: ({ pageParam }) =>
      getReviewLikersAction(reviewId, pageParam, limit),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore && lastPage.nextCursor
        ? lastPage.nextCursor
        : undefined,
    enabled: enabled && !!reviewId,
  })
}
