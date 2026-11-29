import { NextResponse, type NextRequest } from "next/server";

const VIDEO_ID = /^[A-Za-z0-9_-]{6,32}$/;
const REQUEST_TIMEOUT_MS = 6_000;

/**
 * Serves YouTube thumbnails through our own origin so a changed thumbnail is
 * picked up within a few minutes instead of staying in browser caches for
 * hours. YouTube keeps the same thumbnail URL when artwork changes, which is
 * why the direct i.ytimg.com URLs cannot be trusted to refresh.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!VIDEO_ID.test(id)) {
    return new NextResponse(null, { status: 400 });
  }

  const preferHighQuality =
    request.nextUrl.searchParams.get("quality") !== "hq";

  const qualities = preferHighQuality
    ? ["maxresdefault", "sddefault", "hqdefault"]
    : ["hqdefault"];

  // Start every candidate at once. YouTube's maxres image can be slow on a
  // cold cache, so waiting for it serially would make the fallback useless.
  const pending = qualities.map((quality) => fetchThumbnail(id, quality));

  for (const candidate of pending) {
    const thumbnail = await candidate;
    if (!thumbnail) continue;

    return new NextResponse(thumbnail.body, {
      status: 200,
      headers: {
        "Content-Type": thumbnail.contentType,
        "Cache-Control":
          "public, max-age=300, s-maxage=300, stale-while-revalidate=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return new NextResponse(null, {
    status: 404,
    headers: {
      "Cache-Control": "public, max-age=60",
    },
  });
}

async function fetchThumbnail(id: string, quality: string) {
  try {
    const response = await fetch(
      `https://i.ytimg.com/vi/${id}/${quality}.jpg`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );

    if (!response.ok) return null;

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) return null;

    return { body: response.body, contentType };
  } catch {
    return null;
  }
}
