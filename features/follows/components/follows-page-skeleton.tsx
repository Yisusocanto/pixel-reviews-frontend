import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton"

export function FollowsPageSkeleton() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border/80 bg-background/60 px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
          <Skeleton className="h-4 w-36" />

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-5">
              <Skeleton className="size-16 rounded-full sm:size-20" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-8 w-44 sm:h-9" />
                <Skeleton className="h-4 w-52" />
              </div>
            </div>
            <Skeleton className="h-8 w-24 rounded-md" />
          </div>

          <div className="flex items-center gap-2 border-t border-border/60 pt-4">
            <Skeleton className="h-9 w-28 rounded-lg" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <SkeletonGroup
          label="Loading follow connections"
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/60 p-4"
            >
              <div className="flex items-center gap-3.5">
                <Skeleton className="size-11 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
              </div>
              <Skeleton className="h-7 w-24 rounded-md" />
            </div>
          ))}
        </SkeletonGroup>
      </main>
    </div>
  )
}

export default FollowsPageSkeleton
