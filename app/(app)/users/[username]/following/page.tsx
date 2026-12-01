import {
  getFollowSummaryAction,
  getUserFollowingAction,
} from "@/features/follows/actions"
import FollowsListView from "@/features/follows/components/follows-list-view"
import { getUserAction } from "@/features/users/actions"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>
}): Promise<Metadata> {
  const { username } = await params
  return {
    title: `Following by @${username}`,
    description: `See who @${username} follows on Pixel Reviews.`,
  }
}

async function UserFollowingPage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params

  let user
  let followSummary
  let initialFollowing

  try {
    ;[user, followSummary, initialFollowing] = await Promise.all([
      getUserAction(username),
      getFollowSummaryAction(username).catch(() => undefined),
      getUserFollowingAction(username, undefined, 20).catch(() => undefined),
    ])
  } catch {
    notFound()
  }

  if (!user) {
    notFound()
  }

  return (
    <FollowsListView
      user={user}
      activeTab="following"
      initialFollowSummary={followSummary}
      initialList={initialFollowing}
    />
  )
}

export default UserFollowingPage
