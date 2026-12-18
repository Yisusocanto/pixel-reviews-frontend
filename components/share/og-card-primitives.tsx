import {
  DARK_PATH,
  ORANGE_PATH,
  WHITE_PATH,
} from "@/components/ui/pixel-gamepad-icon"
import { Game } from "@/features/games/types"
import { Review } from "@/features/reviews/types"
import { User, UserStats } from "@/features/users/types"
import {
  getOgSafeImageUrl,
  ShareCardFormat,
  truncateText,
} from "@/lib/og-image-utils"
import dayjs from "dayjs"

const STAR_PATH =
  "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"

function BrandHeader({ scale = 1 }: { scale?: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: `${Math.round(16 * scale)}px`,
      }}
    >
      <svg
        width={Math.round(68 * scale)}
        height={Math.round(34 * scale)}
        viewBox="0 0 30 15"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={ORANGE_PATH} fill="#FF4D00" />
        <path d={WHITE_PATH} fill="#FFFFFF" />
        <path d={DARK_PATH} fill="#18181B" />
      </svg>
      <div
        style={{
          display: "flex",
          fontSize: `${Math.round(30 * scale)}px`,
          fontWeight: 900,
          letterSpacing: "-0.03em",
        }}
      >
        <span style={{ color: "#FF4D00", marginRight: "8px" }}>Pixel</span>
        <span style={{ color: "#FAFAFA" }}>Reviews</span>
      </div>
    </div>
  )
}

function StarIcon({
  size = 24,
  color = "#FF4D00",
}: {
  size?: number
  color?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={STAR_PATH} />
    </svg>
  )
}

function StarRow({ score, size = 32 }: { score: number; size?: number }) {
  const rounded = Math.max(0, Math.min(5, Math.round(score)))
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      {[1, 2, 3, 4, 5].map((index) => (
        <StarIcon
          key={index}
          size={size}
          color={index <= rounded ? "#FF4D00" : "#27272A"}
        />
      ))}
    </div>
  )
}

function AvatarCircle({
  username,
  avatarSrc,
  size,
  fontSize,
}: {
  username: string
  avatarSrc?: string | null
  size: number
  fontSize: number
}) {
  if (avatarSrc) {
    return (
      <div
        style={{
          display: "flex",
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "999px",
          overflow: "hidden",
          border: "2px solid rgba(255, 77, 0, 0.5)",
          flexShrink: 0,
        }}
      >
        <img
          src={avatarSrc}
          alt=""
          width={size}
          height={size}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            objectFit: "cover",
            borderRadius: "999px",
          }}
        />
      </div>
    )
  }

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "999px",
        backgroundColor: "#FF4D00",
        color: "#0B0C0F",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: `${fontSize}px`,
        fontWeight: 900,
        textTransform: "uppercase",
        flexShrink: 0,
      }}
    >
      {username.slice(0, 2)}
    </div>
  )
}

export function ReviewShareCardTemplate({
  review,
  format,
  avatarSrc,
}: {
  review: Review
  format: ShareCardFormat
  avatarSrc?: string | null
}) {
  const isStory = format === "story"
  const height = isStory ? 1920 : 1350
  const coverUrl = getOgSafeImageUrl(review.game?.imageUrl, "t_cover_big_2x")
  const backdropUrl = getOgSafeImageUrl(
    review.game?.backgroundImage ||
      review.game?.screenshots?.[0] ||
      review.game?.imageUrl,
    "t_1080p"
  )
  const username = review.user?.username || "player"
  const releaseYear =
    review.game?.releaseDate && dayjs(review.game.releaseDate).isValid()
      ? dayjs(review.game.releaseDate).format("YYYY")
      : null
  const reviewHeadline = review.title?.trim()
    ? truncateText(review.title, isStory ? 80 : 64)
    : `${review.game?.title || "Game"} Verdict`
  const reviewBody = review.containsSpoilers
    ? `Contains spoilers — read the full ${review.score}/5 verdict on Pixel Reviews.`
    : review.content?.trim()
      ? `“${truncateText(review.content, isStory ? 340 : 210)}”`
      : `Rated ${review.score} out of 5 stars on Pixel Reviews.`

  return (
    <div
      style={{
        width: "1080px",
        height: `${height}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        backgroundColor: "#0B0C0F",
        color: "#FAFAFA",
        fontFamily: "sans-serif",
        padding: isStory ? "96px 76px" : "64px 72px",
        overflow: "hidden",
      }}
    >
      {backdropUrl && (
        <img
          src={backdropUrl}
          alt=""
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1080px",
            height: `${height}px`,
            objectFit: "cover",
            opacity: 0.24,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "1080px",
          height: `${height}px`,
          backgroundImage:
            "radial-gradient(circle at 85% 14%, rgba(255, 77, 0, 0.28) 0%, rgba(11, 12, 15, 0) 48%), linear-gradient(180deg, rgba(11,12,15,0.82) 0%, rgba(11,12,15,0.96) 52%, rgba(11,12,15,0.99) 100%)",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <BrandHeader scale={isStory ? 1.25 : 1.1} />
        <div
          style={{
            display: "flex",
            padding: "12px 24px",
            borderRadius: "999px",
            backgroundColor: "rgba(255, 77, 0, 0.16)",
            border: "2px solid rgba(255, 77, 0, 0.55)",
            color: "#FF4D00",
            fontSize: "22px",
            fontWeight: 800,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          Player Review
        </div>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: isStory ? "48px" : "34px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "40px",
          }}
        >
          {coverUrl && (
            <div
              style={{
                display: "flex",
                width: isStory ? "300px" : "240px",
                height: isStory ? "450px" : "360px",
                borderRadius: "24px",
                overflow: "hidden",
                border: "3px solid rgba(255,255,255,0.18)",
                boxShadow: "0 28px 70px rgba(0,0,0,0.8)",
                flexShrink: 0,
              }}
            >
              <img
                src={coverUrl}
                alt=""
                style={{
                  width: isStory ? "300px" : "240px",
                  height: isStory ? "450px" : "360px",
                  objectFit: "cover",
                }}
              />
            </div>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              flex: 1,
            }}
          >
            {releaseYear && (
              <span
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: "#A1A1AA",
                }}
              >
                {releaseYear}
              </span>
            )}
            <div
              style={{
                fontSize: isStory ? "58px" : "50px",
                fontWeight: 900,
                lineHeight: 1.04,
                letterSpacing: "-0.03em",
                textTransform: "uppercase",
              }}
            >
              {truncateText(review.game?.title || "Video Game", 42)}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                padding: "22px 28px",
                borderRadius: "20px",
                backgroundColor: "rgba(24, 24, 27, 0.92)",
                border: "2px solid rgba(255, 77, 0, 0.5)",
                alignSelf: "flex-start",
              }}
            >
              <StarRow score={review.score} size={isStory ? 42 : 36} />
              <span
                style={{
                  fontSize: isStory ? "38px" : "32px",
                  fontWeight: 900,
                  color: "#FAFAFA",
                }}
              >
                {`${review.score}.0 / 5.0`}
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            padding: isStory ? "48px" : "38px",
            borderRadius: "28px",
            backgroundColor: "rgba(24, 24, 27, 0.88)",
            border: "1px solid #27272A",
          }}
        >
          <div
            style={{
              fontSize: isStory ? "44px" : "36px",
              fontWeight: 900,
              lineHeight: 1.15,
              color: "#FAFAFA",
            }}
          >
            {reviewHeadline}
          </div>
          <div
            style={{
              fontSize: isStory ? "32px" : "27px",
              lineHeight: 1.48,
              color: "#D4D4D8",
            }}
          >
            {reviewBody}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "18px",
              borderTop: "1px solid #27272A",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <AvatarCircle
                username={username}
                avatarSrc={avatarSrc}
                size={56}
                fontSize={24}
              />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#FAFAFA",
                  }}
                >
                  {`@${username}`}
                </span>
                <span style={{ fontSize: "20px", color: "#A1A1AA" }}>
                  Verified Player Log
                </span>
              </div>
            </div>
            {dayjs(review.createdAt).isValid() && (
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 600,
                  color: "#71717A",
                }}
              >
                {dayjs(review.createdAt).format("DD/MM/YYYY")}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid #27272A",
          paddingTop: "28px",
          fontSize: "26px",
        }}
      >
        <span style={{ color: "#A1A1AA", fontWeight: 600 }}>
          pixelreviews.app
        </span>
        <span style={{ color: "#FF4D00", fontWeight: 800 }}>
          Your circle. No filters.
        </span>
      </div>
    </div>
  )
}

export function ProfileShareCardTemplate({
  user,
  userStats,
  favGames,
  format,
  avatarSrc,
}: {
  user: User
  userStats?: UserStats
  favGames: Game[]
  format: ShareCardFormat
  avatarSrc?: string | null
}) {
  const isStory = format === "story"
  const height = isStory ? 1920 : 1350
  const topFour = favGames.slice(0, 4)
  const backdropUrl = getOgSafeImageUrl(
    topFour[0]?.backgroundImage || topFour[0]?.imageUrl,
    "t_1080p"
  )
  const distribution = userStats?.ratingDistribution ?? []

  return (
    <div
      style={{
        width: "1080px",
        height: `${height}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        backgroundColor: "#0B0C0F",
        color: "#FAFAFA",
        fontFamily: "sans-serif",
        padding: isStory ? "92px 72px" : "58px 68px",
        overflow: "hidden",
      }}
    >
      {backdropUrl && (
        <img
          src={backdropUrl}
          alt=""
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1080px",
            height: `${height}px`,
            objectFit: "cover",
            opacity: 0.2,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "1080px",
          height: `${height}px`,
          backgroundImage:
            "radial-gradient(circle at 82% 12%, rgba(255, 77, 0, 0.3) 0%, rgba(11, 12, 15, 0) 46%), linear-gradient(180deg, rgba(11,12,15,0.85) 0%, rgba(11,12,15,0.97) 55%, rgba(11,12,15,1) 100%)",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <BrandHeader scale={isStory ? 1.2 : 1.05} />
        <div
          style={{
            display: "flex",
            padding: "12px 24px",
            borderRadius: "999px",
            backgroundColor: "rgba(255, 77, 0, 0.16)",
            border: "2px solid rgba(255, 77, 0, 0.55)",
            color: "#FF4D00",
            fontSize: "21px",
            fontWeight: 800,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          Gamer DNA
        </div>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: isStory ? "42px" : "28px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "28px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <AvatarCircle
              username={user.username}
              avatarSrc={avatarSrc}
              size={isStory ? 104 : 88}
              fontSize={isStory ? 42 : 36}
            />
            <div
              style={{ display: "flex", flexDirection: "column", gap: "6px" }}
            >
              <span
                style={{
                  fontSize: isStory ? "54px" : "46px",
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                }}
              >
                {`@${user.username}`}
              </span>
              {user.bio && (
                <span
                  style={{
                    fontSize: "24px",
                    color: "#A1A1AA",
                    maxWidth: "620px",
                  }}
                >
                  {truncateText(user.bio, 72)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "20px" }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              padding: isStory ? "28px" : "22px",
              borderRadius: "22px",
              backgroundColor: "rgba(24,24,27,0.9)",
              border: "1px solid #27272A",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#A1A1AA",
                textTransform: "uppercase",
              }}
            >
              Reviews
            </span>
            <span
              style={{
                fontSize: isStory ? "52px" : "42px",
                fontWeight: 900,
                color: "#FF4D00",
                marginTop: "6px",
              }}
            >
              {userStats?.totalReviews ?? 0}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              padding: isStory ? "28px" : "22px",
              borderRadius: "22px",
              backgroundColor: "rgba(24,24,27,0.9)",
              border: "1px solid #27272A",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#A1A1AA",
                textTransform: "uppercase",
              }}
            >
              Logged Games
            </span>
            <span
              style={{
                fontSize: isStory ? "52px" : "42px",
                fontWeight: 900,
                color: "#FAFAFA",
                marginTop: "6px",
              }}
            >
              {userStats?.totalRatings ?? 0}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              padding: isStory ? "28px" : "22px",
              borderRadius: "22px",
              backgroundColor: "rgba(24,24,27,0.9)",
              border: "1px solid #27272A",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#A1A1AA",
                textTransform: "uppercase",
              }}
            >
              Avg Score
            </span>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginTop: "6px",
              }}
            >
              <span
                style={{
                  fontSize: isStory ? "52px" : "42px",
                  fontWeight: 900,
                  color: "#FAFAFA",
                }}
              >
                {userStats?.avgRating ? userStats.avgRating.toFixed(1) : "—"}
              </span>
              {Boolean(userStats?.avgRating) && (
                <StarIcon size={isStory ? 42 : 34} color="#FF4D00" />
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <span
            style={{
              fontSize: "22px",
              fontWeight: 800,
              letterSpacing: "0.22em",
              color: "#FF4D00",
              textTransform: "uppercase",
            }}
          >
            All-Time Top 4 Favorites
          </span>

          <div style={{ display: "flex", gap: "20px" }}>
            {[0, 1, 2, 3].map((slot) => {
              const game = topFour[slot]
              const cover = getOgSafeImageUrl(game?.imageUrl, "t_cover_big_2x")
              const cardWidth = 219
              const cardHeight = isStory ? 328 : 280
              return (
                <div
                  key={slot}
                  style={{
                    width: `${cardWidth}px`,
                    height: `${cardHeight}px`,
                    borderRadius: "20px",
                    overflow: "hidden",
                    backgroundColor: "#18181B",
                    border: cover
                      ? "2px solid rgba(255,255,255,0.18)"
                      : "2px dashed #27272A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt=""
                      style={{
                        width: `${cardWidth}px`,
                        height: `${cardHeight}px`,
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: "20px",
                        fontWeight: 700,
                        color: "#52525B",
                        textAlign: "center",
                        padding: "16px",
                      }}
                    >
                      {game?.title || `#${slot + 1}`}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {isStory && distribution.length > 0 && (() => {
          const maxCount = Math.max(
            1,
            ...[1, 2, 3, 4, 5].map(
              (star) => distribution.find((d) => d.stars === star)?.count ?? 0
            )
          )
          return (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "24px",
                padding: "36px 40px",
                borderRadius: "28px",
                backgroundColor: "rgba(24,24,27,0.92)",
                border: "1px solid #27272A",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontSize: "20px",
                    fontWeight: 800,
                    letterSpacing: "0.22em",
                    color: "#FF4D00",
                    textTransform: "uppercase",
                  }}
                >
                  Rating Distribution
                </span>
                <span
                  style={{
                    fontSize: "19px",
                    fontWeight: 700,
                    color: "#A1A1AA",
                  }}
                >
                  {`${userStats?.totalRatings ?? 0} total`}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "22px",
                  height: "248px",
                }}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const entry = distribution.find((d) => d.stars === star)
                  const count = entry?.count ?? 0
                  const isPeak = count > 0 && count === maxCount
                  const barHeight =
                    count > 0
                      ? Math.max(28, Math.round((count / maxCount) * 168))
                      : 10

                  return (
                    <div
                      key={star}
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        height: "248px",
                        gap: "12px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "22px",
                          fontWeight: 900,
                          color: isPeak
                            ? "#FF4D00"
                            : count > 0
                              ? "#E4E4E7"
                              : "#52525B",
                        }}
                      >
                        {String(count)}
                      </span>
                      <div
                        style={{
                          width: "100%",
                          height: "168px",
                          borderRadius: "16px",
                          backgroundColor: "rgba(39,39,42,0.45)",
                          display: "flex",
                          alignItems: "flex-end",
                          overflow: "hidden",
                          padding: "4px",
                        }}
                      >
                        <div
                          style={{
                            width: "100%",
                            height: `${barHeight}px`,
                            borderRadius: "12px",
                            ...(count > 0
                              ? {
                                  backgroundImage: isPeak
                                    ? "linear-gradient(180deg, #FF7A29 0%, #FF4D00 100%)"
                                    : "linear-gradient(180deg, rgba(255,77,0,0.82) 0%, rgba(255,77,0,0.45) 100%)",
                                }
                              : {}),
                            backgroundColor:
                              count > 0 ? "#FF4D00" : "rgba(63,63,70,0.55)",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "22px",
                            fontWeight: 800,
                            color: count > 0 ? "#FAFAFA" : "#71717A",
                          }}
                        >
                          {String(star)}
                        </span>
                        <StarIcon
                          size={18}
                          color={count > 0 ? "#FF4D00" : "#52525B"}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })()}
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid #27272A",
          paddingTop: "26px",
          fontSize: "25px",
        }}
      >
        <span style={{ color: "#A1A1AA", fontWeight: 600 }}>
          {`pixelreviews.app/users/${user.username}`}
        </span>
        <span style={{ color: "#FF4D00", fontWeight: 800 }}>
          Build your Top 4 →
        </span>
      </div>
    </div>
  )
}
