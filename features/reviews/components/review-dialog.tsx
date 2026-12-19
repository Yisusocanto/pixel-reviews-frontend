"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import ShareDialog from "@/components/share/share-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import StarRating from "@/components/ui/star-rating"
import { Textarea } from "@/components/ui/textarea"
import { getGameAction } from "@/features/games/actions"
import { Game } from "@/features/games/types"
import ReviewModerationNotice from "@/features/reviews/components/review-moderation-notice"
import { COMPLETION_STATUS_ICONS } from "@/features/reviews/components/review-play-details"
import {
  useCreateReview,
  useUpdateReview,
  useUserGameReview,
} from "@/features/reviews/hooks"
import {
  COMPLETION_STATUS_META,
  COMPLETION_STATUS_ORDER,
  MAX_HOURS_PLAYED,
  countActivePlayDetails,
  isValidHoursPlayedInput,
  parseHoursPlayedInput,
} from "@/features/reviews/play-details"
import { CompletionStatus, Review } from "@/features/reviews/types"
import { cn } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import {
  ChevronDown,
  Clock,
  Gamepad2,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import z from "zod"

interface Props {
  game: Game
  review?: Review | null
  isOpen?: boolean
  onOpenChange?: (v: boolean) => void
  trigger?: React.ReactElement
}

const optionalString = () =>
  z
    .string()
    .trim()
    .min(3, "Minimum 3 characters")
    .optional()
    .or(z.literal("").transform(() => undefined))

const schema = z
  .object({
    score: z
      .number()
      .min(1, "The minimum score is 1")
      .max(5, "The maximum score is 5"),
    title: optionalString(),
    content: optionalString(),
    containsSpoilers: z.boolean(),
    completionStatus: z
      .enum(["completed", "playing", "dropped", "platinum"])
      .nullable()
      .optional(),
    platformId: z.string().nullable().optional(),
    hoursPlayed: z.string().optional().refine(isValidHoursPlayedInput, {
      message: "Enter a whole number between 0 and 100,000",
    }),
    isReplay: z.boolean(),
  })
  .refine(
    (data) => {
      const hasTitle = Boolean(data.title)
      const hasContent = Boolean(data.content)

      return hasTitle === hasContent
    },
    {
      message:
        "If you provide a title you have to write the content of the review too.",
      path: ["content"],
    }
  )

type ReviewFormValues = {
  score: number
  title?: string
  content?: string
  containsSpoilers: boolean
  completionStatus?: CompletionStatus | null
  platformId?: string | null
  hoursPlayed?: string
  isReplay: boolean
}

function ReviewDialog({
  game,
  review: initialReview,
  isOpen: externalOpen,
  onOpenChange: externalOnOpenChange,
  trigger,
}: Props) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [detailsOpenOverride, setDetailsOpenOverride] = useState<
    boolean | null
  >(null)
  const [celebrationReview, setCelebrationReview] = useState<Review | null>(
    null
  )
  const isControlled = externalOpen !== undefined
  const open = isControlled ? externalOpen : internalOpen

  const router = useRouter()
  const { data: userReview } = useUserGameReview(game.id, initialReview)
  const currentReview = userReview !== undefined ? userReview : initialReview
  const isEditing = Boolean(currentReview?.id)

  const initialPlatforms = useMemo(
    () => game.platforms ?? [],
    [game.platforms]
  )
  const hasInitialPlatforms = initialPlatforms.length > 0

  const { data: fetchedGame, isLoading: isLoadingPlatforms } = useQuery({
    queryKey: ["gamePlatforms", game.slug],
    queryFn: () => getGameAction(game.slug),
    enabled: open && !hasInitialPlatforms && Boolean(game.slug),
    staleTime: 1000 * 60 * 10,
  })

  const availablePlatforms = useMemo(() => {
    const base = hasInitialPlatforms
      ? initialPlatforms
      : (fetchedGame?.platforms ?? [])
    const existingPlatform = currentReview?.platform
    if (
      existingPlatform &&
      !base.some((platform) => platform.id === existingPlatform.id)
    ) {
      return [existingPlatform, ...base]
    }
    return base
  }, [
    hasInitialPlatforms,
    initialPlatforms,
    fetchedGame?.platforms,
    currentReview?.platform,
  ])

  const defaultValues = useMemo<ReviewFormValues>(
    () => ({
      score: currentReview?.score ?? 0,
      title: currentReview?.title ?? "",
      content: currentReview?.content ?? "",
      containsSpoilers: Boolean(currentReview?.containsSpoilers),
      completionStatus: currentReview?.completionStatus ?? null,
      platformId:
        currentReview?.platformId ?? currentReview?.platform?.id ?? null,
      hoursPlayed:
        currentReview?.hoursPlayed != null
          ? String(currentReview.hoursPlayed)
          : "",
      isReplay: Boolean(currentReview?.isReplay),
    }),
    [currentReview]
  )

  const hasSavedDetails = countActivePlayDetails(defaultValues) > 0
  const detailsOpen = detailsOpenOverride ?? hasSavedDetails

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const [
    watchedCompletionStatus,
    watchedPlatformId,
    watchedHoursPlayed,
    watchedIsReplay,
  ] = useWatch({
    control,
    name: ["completionStatus", "platformId", "hoursPlayed", "isReplay"],
  })

  const activeDetailsCount = countActivePlayDetails({
    completionStatus: watchedCompletionStatus,
    platformId: watchedPlatformId,
    hoursPlayed: watchedHoursPlayed,
    isReplay: watchedIsReplay,
  })

  useEffect(() => {
    if (open) {
      reset(defaultValues)
    }
  }, [open, defaultValues, reset])

  const setOpen = (nextOpen: boolean) => {
    if (!nextOpen) {
      setDetailsOpenOverride(null)
    }
    if (!isControlled) {
      setInternalOpen(nextOpen)
    }
    externalOnOpenChange?.(nextOpen)
  }

  const { mutate: createReview, isPending: isCreating } = useCreateReview()
  const { mutate: updateReview, isPending: isUpdating } = useUpdateReview()
  const isPending = isCreating || isUpdating

  const handleMutationSuccess = (savedReview?: Review, openShare?: boolean) => {
    setOpen(false)
    if (openShare && savedReview?.id) {
      setCelebrationReview(savedReview)
    }
    window.setTimeout(() => {
      router.refresh()
    }, 150)
  }

  const onSubmit = handleSubmit(
    (data) => {
      const hasText = Boolean(data.title && data.content)
      const containsSpoilers = hasText ? data.containsSpoilers : false
      const parsedHours = parseHoursPlayedInput(data.hoursPlayed)

      if (isEditing && currentReview) {
        updateReview(
          {
            id: currentReview.id,
            data: {
              score: data.score,
              title: data.title ? data.title.trim() : null,
              content: data.content ? data.content.trim() : null,
              containsSpoilers,
              isReplay: data.isReplay,
              hoursPlayed: parsedHours,
              completionStatus: data.completionStatus ?? null,
              platformId: data.platformId ?? null,
            },
          },
          {
            onSuccess: (updated) => handleMutationSuccess(updated, false),
          }
        )
      } else {
        createReview(
          {
            score: data.score,
            title: data.title ? data.title.trim() : undefined,
            content: data.content ? data.content.trim() : undefined,
            gameId: game.id,
            containsSpoilers,
            isReplay: data.isReplay,
            hoursPlayed: parsedHours ?? undefined,
            completionStatus: data.completionStatus ?? undefined,
            platformId: data.platformId ?? undefined,
          },
          {
            onSuccess: (created) =>
              handleMutationSuccess(created, Boolean(data.title && data.content)),
          }
        )
      }
    },
    (formErrors) => {
      if (formErrors.hoursPlayed) {
        setDetailsOpenOverride(true)
      }
    }
  )

  return (
    <>
      {celebrationReview && (
        <ShareDialog
          target={{
            kind: "review",
            reviewId: celebrationReview.id,
            gameTitle: game.title,
            score: celebrationReview.score,
            username: celebrationReview.user?.username,
            reviewTitle: celebrationReview.title,
          }}
          trigger={null}
          open={Boolean(celebrationReview)}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              setCelebrationReview(null)
            }
          }}
          celebrationTitle="Review Published! Share Your Verdict"
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        {trigger !== null && (
          <DialogTrigger
            render={
              trigger ?? (
                <Button
                  className="w-fit"
                  variant={isEditing ? "outline" : "default"}
                >
                  {isEditing ? "Edit review" : "Review it"}
                </Button>
              )
            }
          />
        )}
        <DialogContent
          className={
            "max-h-[90dvh] w-[calc(100%-1rem)] max-w-lg! overflow-y-auto border-t-2 border-t-primary p-4 sm:p-6"
          }
        >
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">
              {isEditing
                ? `Edit review for ${game.title}`
                : `Review ${game.title}`}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {isEditing
                ? "Update your review and rating for this game"
                : "Share your opinion with the community and upgrade your status"}
            </DialogDescription>
          </DialogHeader>
          {isEditing && currentReview && (
            <ReviewModerationNotice review={currentReview} compact />
          )}
          <div>
            <form onSubmit={onSubmit} id="review-form">
              <div>
                <Controller
                  control={control}
                  name="score"
                  render={({ field }) => (
                    <Field data-invalid={!!errors.score}>
                      <StarRating
                        value={field.value}
                        onValueChange={field.onChange}
                        showValue
                        size="md"
                      />
                      <FieldError>{errors.score?.message}</FieldError>
                    </Field>
                  )}
                />
              </div>
              <Separator className={"my-4"} />
              <FieldGroup>
                <Controller
                  control={control}
                  name="title"
                  render={({ field }) => (
                    <Field data-invalid={!!errors.title}>
                      <FieldLabel>Title</FieldLabel>
                      <Input
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        placeholder="the review title"
                      />
                      <FieldError>{errors.title?.message}</FieldError>
                    </Field>
                  )}
                />
                <Controller
                  control={control}
                  name="content"
                  render={({ field }) => (
                    <Field data-invalid={!!errors.content}>
                      <FieldLabel>Content</FieldLabel>
                      <Textarea
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        placeholder="Your amazing opinion"
                      />
                      <Textarea
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          placeholder="Your amazing opinion"
                        />
                        <FieldDescription>
                          {(field.value ?? "").length} characters
                        </FieldDescription>
                      <FieldError>{errors.content?.message}</FieldError>
                    </Field>
                  )}
                />
                <Controller
                  control={control}
                  name="containsSpoilers"
                  render={({ field }) => (
                    <Field
                      data-invalid={!!errors.containsSpoilers}
                      orientation={"horizontal"}
                    >
                      <Checkbox
                        id="review-contains-spoilers"
                        checked={Boolean(field.value)}
                        onCheckedChange={(checked) =>
                          field.onChange(Boolean(checked))
                        }
                      />
                      <FieldContent>
                        <FieldLabel htmlFor="review-contains-spoilers">
                          Contains spoilers
                        </FieldLabel>
                        <FieldDescription>
                          Mark this if you discuss story beats, endings, or
                          late-game surprises.
                        </FieldDescription>
                      </FieldContent>
                    </Field>
                  )}
                />
                <Collapsible
                  open={detailsOpen}
                  onOpenChange={setDetailsOpenOverride}
                  className="overflow-hidden rounded-xl border border-border/80 bg-secondary/25"
                >
                  <CollapsibleTrigger
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-secondary/60"
                  >
                    <div className="flex items-center gap-2.5">
                      <SlidersHorizontal className="size-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">
                        Play details
                      </span>
                      {activeDetailsCount > 0 ? (
                        <span className="rounded-full border border-primary/35 bg-primary/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                          {`${activeDetailsCount} set`}
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">
                          Optional
                        </span>
                      )}
                    </div>
                    <ChevronDown
                      className={cn(
                        "size-4 text-muted-foreground transition-transform duration-200",
                        detailsOpen && "rotate-180"
                      )}
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="border-t border-border/60 p-3.5 sm:p-4">
                    <div className="flex flex-col gap-4">
                      <Controller
                        control={control}
                        name="completionStatus"
                        render={({ field }) => (
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                              <FieldLabel className="text-xs font-medium text-foreground/90">
                                Play status
                              </FieldLabel>
                              {field.value && (
                                <span className="text-[11px] text-muted-foreground">
                                  Click again to clear
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {COMPLETION_STATUS_ORDER.map((status) => {
                                const meta = COMPLETION_STATUS_META[status]
                                const Icon = COMPLETION_STATUS_ICONS[status]
                                const isSelected = field.value === status
                                return (
                                  <button
                                    key={status}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() =>
                                      field.onChange(isSelected ? null : status)
                                    }
                                    className={cn(
                                      "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-all",
                                      isSelected
                                        ? meta.activeButtonClass
                                        : "border-border/80 bg-background/60 text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                                    )}
                                  >
                                    <Icon className="size-3.5 shrink-0" />
                                    <span className="truncate">{meta.label}</span>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      />

                      <Controller
                        control={control}
                        name="platformId"
                        render={({ field }) => (
                          <div className="flex flex-col gap-2">
                            <FieldLabel className="flex items-center gap-1.5 text-xs font-medium text-foreground/90">
                              <Gamepad2 className="size-3.5 text-muted-foreground" />
                              <span>Platform played on</span>
                            </FieldLabel>
                            {isLoadingPlatforms &&
                            availablePlatforms.length === 0 ? (
                              <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
                                <Spinner className="size-3.5" />
                                <span>Loading platforms...</span>
                              </div>
                            ) : availablePlatforms.length === 0 ? (
                              <p className="text-xs text-muted-foreground">
                                No platforms listed for this game.
                              </p>
                            ) : (
                              <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pr-1">
                                {availablePlatforms.map((platform) => {
                                  const isSelected = field.value === platform.id
                                  return (
                                    <button
                                      key={platform.id}
                                      type="button"
                                      aria-pressed={isSelected}
                                      onClick={() =>
                                        field.onChange(
                                          isSelected ? null : platform.id
                                        )
                                      }
                                      className={cn(
                                        "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-all",
                                        isSelected
                                          ? "border-primary/60 bg-primary/15 text-primary ring-1 ring-primary/30"
                                          : "border-border/80 bg-background/60 text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                                      )}
                                    >
                                      {platform.name}
                                    </button>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      />

                      <Controller
                        control={control}
                        name="hoursPlayed"
                        render={({ field }) => (
                          <Field data-invalid={!!errors.hoursPlayed}>
                            <FieldLabel
                              htmlFor="review-hours-played"
                              className="text-xs font-medium text-foreground/90"
                            >
                              Hours played
                            </FieldLabel>
                            <div className="relative">
                              <Clock className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                              <Input
                                id="review-hours-played"
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={MAX_HOURS_PLAYED}
                                step={1}
                                placeholder="e.g. 42"
                                value={field.value ?? ""}
                                onChange={field.onChange}
                                className="pr-16 pl-9 font-mono"
                              />
                              <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1.5">
                                {field.value && (
                                  <button
                                    type="button"
                                    aria-label="Clear hours played"
                                    onClick={() => field.onChange("")}
                                    className="cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                  >
                                    <X className="size-3.5" />
                                  </button>
                                )}
                                <span className="pointer-events-none font-mono text-[11px] text-muted-foreground">
                                  hrs
                                </span>
                              </div>
                            </div>
                            <FieldError>
                              {errors.hoursPlayed?.message}
                            </FieldError>
                          </Field>
                        )}
                      />

                      <Controller
                        control={control}
                        name="isReplay"
                        render={({ field }) => (
                          <Field orientation="horizontal">
                            <Checkbox
                              id="review-is-replay"
                              checked={Boolean(field.value)}
                              onCheckedChange={(checked) =>
                                field.onChange(Boolean(checked))
                              }
                            />
                            <FieldContent>
                              <FieldLabel
                                htmlFor="review-is-replay"
                                className="flex items-center gap-1.5"
                              >
                                <RotateCcw className="size-3.5 text-primary" />
                                <span>This was a replay</span>
                              </FieldLabel>
                              <FieldDescription>
                                Mark if you had already played this game before.
                              </FieldDescription>
                            </FieldContent>
                          </Field>
                        )}
                      />
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </FieldGroup>
            </form>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant={"outline"}>Cancel</Button>} />
            <Button form="review-form" type="submit" disabled={isPending}>
              {isPending && <Spinner />}
              {isPending
                ? isEditing
                  ? "Updating..."
                  : "Creating..."
                : isEditing
                  ? "Update Review"
                  : "Create Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export { ReviewDialog }
export default ReviewDialog
