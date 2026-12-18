import sharp from "sharp"

const AVATAR_FETCH_TIMEOUT_MS = 4000
const MAX_AVATAR_BYTES = 5 * 1024 * 1024

export async function fetchOgAvatarDataUrl(
  url: string | null | undefined,
  size = 112
): Promise<string | null> {
  if (!url) return null

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null
  }

  try {
    const response = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(AVATAR_FETCH_TIMEOUT_MS),
    })

    if (!response.ok) return null

    const contentType = response.headers.get("content-type") ?? ""
    if (!contentType.toLowerCase().startsWith("image/")) {
      return null
    }

    const contentLength = response.headers.get("content-length")
    if (contentLength && Number(contentLength) > MAX_AVATAR_BYTES) {
      return null
    }

    const arrayBuffer = await response.arrayBuffer()
    if (
      arrayBuffer.byteLength === 0 ||
      arrayBuffer.byteLength > MAX_AVATAR_BYTES
    ) {
      return null
    }

    const pngBuffer = await sharp(Buffer.from(arrayBuffer))
      .rotate()
      .resize(size, size, { fit: "cover", position: "centre" })
      .png()
      .toBuffer()

    return `data:image/png;base64,${pngBuffer.toString("base64")}`
  } catch {
    return null
  }
}
