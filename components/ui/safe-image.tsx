"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";

import { isOptimizedImageSrc, normalizeImageSrc } from "@/lib/image-hosts";

type SafeImageProps = Omit<ImageProps, "src" | "onError"> & {
  src?: string | null;
  /** Rendered when the URL is missing, invalid, or fails to load. */
  fallback?: ReactNode;
};

/**
 * Image wrapper for URLs stored in the admin app (avatar URLs, post covers,
 * pasted screenshot links).
 *
 * Known hosts use the Next.js optimizer as usual. Any other host — or an
 * `http://` URL the optimizer cannot fetch — loads directly in the browser,
 * so pasting an arbitrary image URL never ends in a broken image. If the URL
 * is dead, `fallback` is shown instead of the browser's broken-image icon.
 */
export function SafeImage({
  src,
  alt,
  fallback = null,
  ...props
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const normalized = normalizeImageSrc(src);

  if (!normalized || failedSrc === normalized) {
    return <>{fallback}</>;
  }

  return (
    <Image
      {...props}
      src={normalized}
      alt={alt}
      unoptimized={!isOptimizedImageSrc(normalized)}
      onError={() => setFailedSrc(normalized)}
    />
  );
}
