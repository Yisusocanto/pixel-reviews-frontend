import { auth } from "@/auth"
import {
  getNotificationsAction,
  getUnreadNotificationsCountAction,
} from "@/features/notifications/actions"
import NotificationsInboxView from "@/features/notifications/components/notifications-inbox-view"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Notifications",
  description: "Stay updated with your followers, review likes, comments, and moderation alerts on Pixel Reviews.",
  robots: { index: false },
}

async function NotificationsPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/feed")
  }

  const [initialNotifications, initialUnreadCount] = await Promise.all([
    getNotificationsAction(undefined, 20, false).catch(() => undefined),
    getUnreadNotificationsCountAction().catch(() => undefined),
  ])

  return (
    <NotificationsInboxView
      initialNotifications={initialNotifications}
      initialUnreadCount={initialUnreadCount}
    />
  )
}

export default NotificationsPage
