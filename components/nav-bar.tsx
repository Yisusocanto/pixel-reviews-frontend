"use client"

import LoginModal from "@/components/auth/login-modal"
import LanguageSwitcher from "@/components/i18n/language-switcher"
import { useLocale } from "@/components/providers/locale-provider"
import SearchNavbar from "@/components/search-navbar"
import { Button } from "@/components/ui/button"
import { PixelGamepadIcon } from "@/components/ui/pixel-gamepad-icon"
import { SidebarTrigger } from "@/components/ui/sidebar"
import NotificationsBell from "@/features/notifications/components/notifications-bell"
import { buildLocalizedPath } from "@/lib/i18n/dictionaries"
import { cn } from "@/lib/utils"
import { ArrowLeft, Search } from "lucide-react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { useState } from "react"

function NavBar() {
  const { data: session } = useSession()
  const { locale, dict } = useLocale()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTab, setModalTab] = useState<"sign-in" | "sign-up">("sign-in")
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const handleOpenAuth = (tab: "sign-in" | "sign-up") => {
    setModalTab(tab)
    setModalOpen(true)
  }

  return (
    <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-2 border-b border-border/80 bg-background/85 px-3 backdrop-blur-md sm:gap-3 sm:px-5">
      {mobileSearchOpen && (
        <div className="flex w-full items-center gap-2 sm:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close search"
            onClick={() => setMobileSearchOpen(false)}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <SearchNavbar
            autoFocus
            onCloseMobile={() => setMobileSearchOpen(false)}
            className="max-w-none"
          />
        </div>
      )}

      <div
        className={cn(
          "flex shrink-0 items-center gap-2",
          mobileSearchOpen && "hidden sm:flex"
        )}
      >
        <SidebarTrigger />
        <Link
          href={buildLocalizedPath(session ? "/feed" : "/", locale)}
          aria-label="Pixel Reviews Home"
          className="flex items-center gap-2 truncate text-base leading-none font-extrabold tracking-tight md:hidden"
        >
          <PixelGamepadIcon
            aria-hidden="true"
            className="h-5 w-10 shrink-0 text-primary"
          />
          <span className="hidden font-black tracking-tight sm:inline">
            <span className="text-primary">Pixel</span> Reviews
          </span>
        </Link>
      </div>

      <SearchNavbar className="hidden sm:block" />

      <div
        className={cn(
          "flex shrink-0 items-center gap-1.5 sm:gap-2",
          mobileSearchOpen && "hidden sm:flex"
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Open search"
          onClick={() => setMobileSearchOpen(true)}
          className="sm:hidden"
        >
          <Search className="size-4" />
        </Button>
        <LanguageSwitcher />
        {session && <NotificationsBell />}
        {!session && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="px-2.5 sm:px-3"
              onClick={() => handleOpenAuth("sign-in")}
            >
              {dict.nav.signIn}
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="px-2.5 sm:px-3"
              onClick={() => handleOpenAuth("sign-up")}
            >
              <span className="sm:hidden">{dict.nav.join}</span>
              <span className="hidden sm:inline">{dict.nav.createAccount}</span>
            </Button>
            <LoginModal
              open={modalOpen}
              onOpenChange={setModalOpen}
              defaultTab={modalTab}
            />
          </>
        )}
      </div>
    </header>
  )
}

export default NavBar
