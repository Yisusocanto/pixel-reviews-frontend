"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import UserAffinityView from "@/features/affinity/components/user-affinity-view"
import { useUserAffinity } from "@/features/affinity/hooks"
import { UserAffinity } from "@/features/affinity/types"
import { Sparkles } from "lucide-react"

interface UserProfileTabsProps {
  username: string
  showAffinityTab: boolean
  initialAffinity?: UserAffinity
  children: React.ReactNode
}

function UserProfileTabs({
  username,
  showAffinityTab,
  initialAffinity,
  children,
}: UserProfileTabsProps) {
  const { data: affinity } = useUserAffinity(
    username,
    initialAffinity,
    showAffinityTab
  )

  if (!showAffinityTab) {
    return <>{children}</>
  }

  const badgeText = affinity
    ? affinity.hasEnoughData && affinity.matchPercentage !== null
      ? `${affinity.matchPercentage}%`
      : `${affinity.commonGamesCount}/${affinity.minCommonGames}`
    : null

  return (
    <Tabs defaultValue="overview" className="w-full gap-8">
      <div className="border-b border-border/70">
        <TabsList variant="line" className="gap-4 px-0">
          <TabsTrigger
            value="overview"
            className="flex-none px-1 pb-3 font-mono text-xs font-semibold tracking-[0.18em] uppercase after:bottom-0 after:bg-primary"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="affinity"
            className="flex-none gap-2 px-1 pb-3 font-mono text-xs font-semibold tracking-[0.18em] uppercase after:bottom-0 after:bg-primary"
          >
            <Sparkles className="size-3.5 text-primary" />
            <span>Affinity</span>
            {badgeText && (
              <span className="rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[11px] font-bold text-primary tabular-nums">
                {badgeText}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="overview" className="flex flex-col gap-10">
        {children}
      </TabsContent>

      <TabsContent value="affinity">
        <UserAffinityView username={username} initialData={initialAffinity} />
      </TabsContent>
    </Tabs>
  )
}

export default UserProfileTabs
