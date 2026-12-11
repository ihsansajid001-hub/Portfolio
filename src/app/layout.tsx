import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Inter_Tight, IBM_Plex_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

const sans = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });


const title = `${site.firstName} — ${site.role}`;
const description =
  "Full-stack developer building products with AI inside them — fast, secure and carefully made. Selected work, approach and contact.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${site.firstName}` },
  description,
  applicationName: site.firstName,
  authors: [{ name: site.firstName, url: site.socials[0]?.href }],
  creator: site.firstName,
  keywords: ["full-stack developer", "portfolio", "Next.js", "React", "AI", site.firstName],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.firstName,
    title,
    description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#04060b",
  colorScheme: "dark",
};

// Runs before the page paints: marks JS as on and, unless the visitor prefers
// reduced motion, starts the dark intro (page hidden, scroll locked, top of
// page). A safety timer reveals the page even if something fails to load.
const INTRO_SCRIPT = `
(function () {
  var h = document.documentElement;
  h.classList.add('js');
  // the intro belongs to the home page only
  if (location.pathname !== '/') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  h.classList.add('intro', 'is-loading');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  setTimeout(function () {
    if (!h.classList.contains('is-loading')) return;
    h.classList.remove('intro', 'is-loading');
    window.dispatchEvent(new Event('intro:done'));
  }, 30000);
})();
`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // the per-request nonce from src/proxy.ts: lets this one inline script run
  // under the Content Security Policy
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Mark JS as available before paint so reveal animations don't flash */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        {/* Start downloading the Zeus picture right away, before the 3D code arrives */}
        {site.zeusImage && !site.zeusModel && (
          <link rel="preload" as="image" href={site.zeusImage} fetchPriority="high" />
        )}
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
