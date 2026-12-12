import { site } from "@/content/site";

/**
 * The site's public address, without a trailing slash: NEXT_PUBLIC_SITE_URL
 * if set, otherwise the domain in content/site.ts. Used for link previews,
 * robots.txt, the sitemap and the contact form's origin check.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/$/, "");
