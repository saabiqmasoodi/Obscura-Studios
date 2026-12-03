/**
 * Central studio configuration.
 *
 * Everything a non-developer is likely to change lives in `site.json`, which
 * the private admin app writes to. This file only adds the runtime bits that
 * depend on the environment.
 *
 * Secrets (the itch.io API key) live in .env.local — never in these files.
 */

import siteConfig from "./site.json";

export const site = {
  ...siteConfig,
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url).replace(/\/$/, ""),
};

export const navigation = site.navigation;

export const secondaryChannel = site.youtube.secondary.url
  ? site.youtube.secondary
  : null;
