import { site } from "@/content/site";

/**
 * The site's public address, without a trailing slash:
 * your own domain if NEXT_PUBLIC_SITE_URL is set, otherwise the address
 * Vercel gives the project, otherwise the fallback in content/site.ts.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : site.url)
).replace(/\/$/, "");
