/**
 * Remote hosts the Next.js image optimizer is allowed to fetch.
 *
 * This list feeds `images.remotePatterns` in next.config.ts. Anything else —
 * for example an avatar URL pasted into the admin app from a random CDN — is
 * still rendered, but loaded directly by the browser (see SafeImage) instead
 * of going through `/_next/image`. That keeps arbitrary admin URLs working
 * without opening the optimizer up to every host on the internet.
 */
export const optimizedRemoteHosts = [
  "img.itch.zone",
  "**.ytimg.com",
  "yt3.googleusercontent.com",
  "yt3.ggpht.com",
  "raw.githubusercontent.com",
] as const;

function hostMatches(hostname: string, pattern: string): boolean {
  if (pattern.startsWith("**.")) {
    const suffix = pattern.slice(3);
    return hostname === suffix || hostname.endsWith(`.${suffix}`);
  }
  return hostname === pattern;
}

/**
 * Normalizes an admin-entered image reference. Returns null when the value
 * cannot be used as an image source (empty or an unsupported protocol).
 */
export function normalizeImageSrc(
  src: string | null | undefined,
): string | null {
  const value = src?.trim();
  if (!value) return null;
  if (value.startsWith("//")) return `https:${value}`;
  if (
    value.startsWith("/") ||
    /^https?:\/\//i.test(value) ||
    /^data:image\//i.test(value)
  ) {
    return value;
  }
  // A bare "host/path" pasted without a scheme.
  if (/^[\w-]+(\.[\w-]+)+(\/|\?|$)/.test(value)) return `https://${value}`;
  return null;
}

/** True when the Next.js optimizer can serve this source itself. */
export function isOptimizedImageSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  if (src.startsWith("data:")) return false;
  try {
    const url = new URL(src);
    if (url.protocol !== "https:") return false;
    return optimizedRemoteHosts.some((pattern) =>
      hostMatches(url.hostname, pattern),
    );
  } catch {
    return false;
  }
}
