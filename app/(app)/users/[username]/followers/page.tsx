import {
  getFollowSummaryAction,
  getUserFollowersAction,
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
    title: `Followers of @${username}`,
    description: `See who follows @${username} on Pixel Reviews.`,
  }
}

async function UserFollowersPage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params

  let user
  let followSummary
  let initialFollowers

  try {
    ;[user, followSummary, initialFollowers] = await Promise.all([
      getUserAction(username),
      getFollowSummaryAction(username).catch(() => undefined),
      getUserFollowersAction(username, undefined, 20).catch(() => undefined),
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
      activeTab="followers"
      initialFollowSummary={followSummary}
      initialList={initialFollowers}
    />
  )
}

export default UserFollowersPage
