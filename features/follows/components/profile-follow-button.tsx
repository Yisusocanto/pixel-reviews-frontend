"use client"

import FollowButton from "@/features/follows/components/follow-button"
import { useFollowSummary } from "@/features/follows/hooks"
import { FollowSummary } from "@/features/follows/types"

interface ProfileFollowButtonProps {
  username: string
  initialFollowSummary?: FollowSummary
}

export function ProfileFollowButton({
  username,
  initialFollowSummary,
}: ProfileFollowButtonProps) {
  const { data: summary } = useFollowSummary(username, initialFollowSummary)

  return (
    <FollowButton
      targetUsername={username}
      isFollowing={summary?.following ?? false}
      size="sm"
    />
  )
}

export default ProfileFollowButton
