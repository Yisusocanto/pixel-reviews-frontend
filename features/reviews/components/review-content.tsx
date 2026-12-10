"use client"

import { useState } from "react"
import ExpandableText from "@/components/expandable-text"
import { Badge } from "@/components/ui/badge-2"
import { Button } from "@/components/ui/button"
import { Spoiler } from "@/components/ui/kokonut-spoiler-text"
import { cn } from "@/lib/utils"
import { AlertTriangle } from "lucide-react"

interface ReviewContentProps {
  content?: string | null
  containsSpoilers?: boolean
  expandable?: boolean
  className?: string
}

const PREVIEW_MAX_LENGTH = 250

function truncatePreview(text: string): string {
  if (text.length <= PREVIEW_MAX_LENGTH) {
    return text
  }
  const sliced = text.slice(0, PREVIEW_MAX_LENGTH)
  const lastSpace = sliced.lastIndexOf(" ")
  const cut =
    lastSpace > PREVIEW_MAX_LENGTH * 0.6 ? sliced.slice(0, lastSpace) : sliced
  return `${cut.trimEnd()}…`
}

function SpoilerReviewBody({
  content,
  expandable,
  className,
}: {
  content: string
  expandable: boolean
  className?: string
}) {
  const [revealed, setRevealed] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  const isLong = expandable && content.length > PREVIEW_MAX_LENGTH
  const displayContent =
    isLong && !isExpanded ? truncatePreview(content) : content

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="warning" appearance="outline" size="sm">
          <AlertTriangle className="size-3" />
          <span>Contains spoilers</span>
        </Badge>
        {!revealed && (
          <span className="text-xs text-muted-foreground">Click to reveal</span>
        )}
      </div>
      <p
        className={cn(
          "leading-relaxed whitespace-pre-line text-muted-foreground antialiased",
          className
        )}
      >
        <Spoiler
          key={content}
          revealed={revealed}
          onRevealedChange={setRevealed}
          label="Contains spoilers. Activate to reveal."
        >
          {displayContent}
        </Spoiler>
      </p>
      {revealed && isLong && (
        <Button
          variant="ghost"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="text-primary"
        >
          {isExpanded ? "Show less" : "Show more"}
        </Button>
      )}
    </div>
  )
}

function ReviewContent({
  content,
  containsSpoilers = false,
  expandable = true,
  className,
}: ReviewContentProps) {
  if (!content) {
    return null
  }

  if (containsSpoilers) {
    return (
      <SpoilerReviewBody
        content={content}
        expandable={expandable}
        className={className}
      />
    )
  }

  if (expandable) {
    return <ExpandableText content={content} className={className} />
  }

  return (
    <p
      className={cn(
        "leading-relaxed whitespace-pre-line text-muted-foreground antialiased",
        className
      )}
    >
      {content}
    </p>
  )
}

export default ReviewContent
