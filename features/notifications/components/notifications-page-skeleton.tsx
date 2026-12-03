import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton"

export function NotificationsPageSkeleton() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border/80 bg-background/60 px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-9 w-48" />
              <Skeleton className="h-4 w-72" />
            </div>
            <Skeleton className="h-8 w-36 rounded-md" />
          </div>

          <div className="flex items-center gap-2 border-t border-border/60 pt-4">
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <SkeletonGroup label="Loading notifications" className="flex flex-col gap-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="flex items-start gap-3.5 rounded-xl border border-border/70 bg-card/60 px-4 py-4 sm:px-5"
            >
              <Skeleton className="size-11 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-3/4 max-w-sm" />
                <Skeleton className="h-3.5 w-1/2 max-w-xs" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </SkeletonGroup>
      </main>
    </div>
  )
}

export default NotificationsPageSkeleton
