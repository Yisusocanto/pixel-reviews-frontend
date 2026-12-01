"use client"

import { useFollowSummary } from "@/features/follows/hooks"
import { FollowSummary } from "@/features/follows/types"
import Link from "next/link"

interface FollowsSectionProps {
  username: string
  initialFollowSummary?: FollowSummary
}

function FollowsSection({
  username,
  initialFollowSummary,
}: FollowsSectionProps) {
  const { data: summary } = useFollowSummary(username, initialFollowSummary)

  const totalFollowers = summary?.totalFollowers ?? 0
  const totalFollowing = summary?.totalFollowing ?? 0

  return (
    <div className="flex flex-wrap items-stretch gap-3">
      <Link
        href={`/users/${username}/followers`}
        className="group rounded-lg border border-border bg-card/90 px-4 py-2.5 text-left shadow-xs transition-colors hover:border-primary/50 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase transition-colors group-hover:text-primary">
          Followers
        </p>
        <p className="mt-0.5 font-heading text-xl font-black text-foreground tabular-nums sm:text-2xl">
          {totalFollowers}
        </p>
      </Link>

      <Link
        href={`/users/${username}/following`}
        className="group rounded-lg border border-border bg-card/90 px-4 py-2.5 text-left shadow-xs transition-colors hover:border-primary/50 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase transition-colors group-hover:text-primary">
          Following
        </p>
        <p className="mt-0.5 font-heading text-xl font-black text-foreground tabular-nums sm:text-2xl">
          {totalFollowing}
        </p>
      </Link>
    </div>
  )
}

export default FollowsSection
