"use client"

import { useLocale } from "@/components/providers/locale-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useSearchGames } from "@/features/games/hooks/use-games"
import { useSearchUsers } from "@/features/users/hooks"
import { cn } from "@/lib/utils"
import dayjs from "dayjs"
import { ArrowRight, Gamepad2, Search, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useEffect, useRef, useState } from "react"
import { useDebounce } from "use-debounce"

function getScoreBadgeColor(score: number | null | undefined) {
  if (score === null || score === undefined) return ""
  if (score >= 75) {
    return "border-emerald-500/40 bg-emerald-950/85 text-emerald-300"
  }
  if (score >= 50) {
    return "border-amber-500/40 bg-amber-950/85 text-amber-300"
  }
  return "border-rose-500/40 bg-rose-950/85 text-rose-300"
}

function SectionHeader({ label, total }: { label: string; total?: number }) {
  return (
    <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
      <span className="font-mono text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
        {label}
      </span>
      {total !== undefined && total > 0 && (
        <span className="font-mono text-[10px] text-muted-foreground">
          {total}
        </span>
      )}
    </div>
  )
}

function SectionSkeleton() {
  return (
    <SkeletonGroup
      label="Loading results"
      className="flex flex-col gap-1 px-2 pb-2"
    >
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="flex items-center gap-3 rounded-lg p-2">
          <Skeleton className="h-10 w-14 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-3/4 rounded" />
            <Skeleton className="h-2.5 w-12 rounded" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  )
}

function SectionMessage({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-3 text-[11px] text-muted-foreground">{children}</p>
  )
}

interface SearchNavbarProps {
  autoFocus?: boolean
  onCloseMobile?: () => void
  className?: string
}

function SearchNavbar({
  autoFocus = false,
  onCloseMobile,
  className,
}: SearchNavbarProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [debouncedTitle] = useDebounce(title, 350)
  const inputRef = useRef<HTMLInputElement>(null)

  const trimmedQuery = debouncedTitle.trim()
  const hasInput = title.trim().length > 0
  const isDebouncing = title.trim() !== trimmedQuery
  const enabled = trimmedQuery.length > 0

  const {
    data: gamesData,
    isLoading: isLoadingGames,
    isError: isErrorGames,
  } = useSearchGames(trimmedQuery, enabled, 5)

  const {
    data: usersData,
    isLoading: isLoadingUsers,
    isError: isErrorUsers,
  } = useSearchUsers(trimmedQuery, enabled, 5)

  const games = gamesData?.pages.flatMap((page) => page.items) ?? []
  const users = usersData?.pages.flatMap((page) => page.items) ?? []
  const totalGames = gamesData?.pages[0]?.total ?? games.length
  const totalUsers = usersData?.pages[0]?.total ?? users.length
  const showGamesLoading = isLoadingGames || isDebouncing
  const showUsersLoading = isLoadingUsers || isDebouncing
  const showSpinner = showGamesLoading || showUsersLoading

  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus()
    }
  }, [autoFocus])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleCloseResult = () => {
    setIsOpen(false)
    onCloseMobile?.()
  }

  const handleClear = () => {
    if (title) {
      setTitle("")
      setIsOpen(false)
      inputRef.current?.focus()
      return
    }
    onCloseMobile?.()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsOpen(false)
      e.currentTarget.blur()
      onCloseMobile?.()
    } else if (e.key === "Enter" && title.trim()) {
      setIsOpen(false)
      e.currentTarget.blur()
      onCloseMobile?.()
      router.push(`/search?q=${encodeURIComponent(title.trim())}`)
    }
  }

  const viewAllHref = `/search?q=${encodeURIComponent(trimmedQuery)}`
  const gamesViewAllHref = `${viewAllHref}&type=games`
  const usersViewAllHref = `${viewAllHref}&type=users`

  return (
    <div
      className={cn("relative w-full max-w-md flex-1", className)}
      ref={ref}
    >
      <div className="group relative flex items-center">
        <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
        <Input
          ref={inputRef}
          value={title}
          placeholder={
            locale === "es"
              ? "Buscar juegos o usuarios..."
              : "Search games or users..."
          }
          type="text"
          onChange={(e) => {
            setTitle(e.target.value)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="h-9 w-full rounded-lg border-border/60 bg-background/60 pr-9 pl-9 text-sm transition-all focus-visible:border-primary/60 focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-primary/20"
        />
        <div className="absolute right-2.5 flex items-center gap-1">
          {hasInput && showSpinner && (
            <Spinner className="size-3.5 text-primary" />
          )}
          {(title || onCloseMobile) && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {isOpen && hasInput && (
        <div className="absolute top-full right-0 left-0 z-50 mt-2 max-h-[70dvh] overflow-y-auto rounded-xl border border-border/80 bg-popover/95 text-popover-foreground shadow-2xl ring-1 ring-black/20 backdrop-blur-md">
          <div>
            <SectionHeader label="Games" total={totalGames} />
            {showGamesLoading && games.length === 0 ? (
              <SectionSkeleton />
            ) : isErrorGames ? (
              <SectionMessage>Could not load games.</SectionMessage>
            ) : games.length === 0 ? (
              <SectionMessage>
                No games found for &quot;{trimmedQuery}&quot;
              </SectionMessage>
            ) : (
              <div className="flex flex-col gap-0.5 px-1.5 pb-1.5">
                {games.map((game) => {
                  const coverImage = game.imageUrl || game.backgroundImage
                  const releaseYear =
                    game.releaseDate && dayjs(game.releaseDate).isValid()
                      ? dayjs(game.releaseDate).format("YYYY")
                      : null

                  return (
                    <Link
                      key={game.slug}
                      href={`/games/${game.slug}`}
                      onClick={handleCloseResult}
                      className="group flex items-center justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-accent/80"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted/30">
                          {coverImage ? (
                            <Image
                              src={coverImage}
                              fill
                              sizes="64px"
                              alt={game.title || "Game cover"}
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
                              <Gamepad2 className="size-4" />
                            </div>
                          )}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate font-heading text-xs font-bold tracking-wide text-foreground uppercase transition-colors group-hover:text-primary sm:text-sm">
                            {game.title}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {releaseYear ?? "TBA"}
                          </span>
                        </div>
                      </div>

                      {game.criticScore !== null &&
                        game.criticScore !== undefined && (
                          <span
                            className={cn(
                              "shrink-0 border px-1.5 py-0.5 font-mono text-xs font-bold",
                              getScoreBadgeColor(game.criticScore)
                            )}
                          >
                            {game.criticScore}
                          </span>
                        )}
                    </Link>
                  )
                })}
                {totalGames > games.length && (
                  <Link
                    href={gamesViewAllHref}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                  >
                    <span>See all {totalGames} games</span>
                    <ArrowRight className="size-3.5 shrink-0" />
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-border/60">
            <SectionHeader label="Users" total={totalUsers} />
            {showUsersLoading && users.length === 0 ? (
              <SectionSkeleton />
            ) : isErrorUsers ? (
              <SectionMessage>Could not load users.</SectionMessage>
            ) : users.length === 0 ? (
              <SectionMessage>
                No users found for &quot;{trimmedQuery}&quot;
              </SectionMessage>
            ) : (
              <div className="flex flex-col gap-0.5 px-1.5 pb-1.5">
                {users.map((user) => (
                  <Link
                    key={user.username}
                    href={`/users/${user.username}`}
                    onClick={() => setIsOpen(false)}
                    className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent/80"
                  >
                    <Avatar className="size-9">
                      <AvatarImage src={user.profilePhotoUrl} />
                      <AvatarFallback className="font-bold uppercase">
                        {user.username.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1 truncate font-heading text-xs font-bold tracking-wide text-foreground uppercase transition-colors group-hover:text-primary sm:text-sm">
                      {user.username}
                    </span>
                  </Link>
                ))}
                {totalUsers > users.length && (
                  <Link
                    href={usersViewAllHref}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                  >
                    <span>See all {totalUsers} users</span>
                    <ArrowRight className="size-3.5 shrink-0" />
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-border/60 bg-muted/20 p-1.5">
            <Link
              href={viewAllHref}
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
            >
              <span className="truncate">View all results</span>
              <ArrowRight className="size-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchNavbar
