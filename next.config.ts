import type { NextConfig } from "next";

// Security headers sent with every response. The Content Security Policy
// itself is set per request in src/proxy.ts, because it carries a fresh nonce.
const securityHeaders = [
  // Only ever talk to this site over HTTPS (2 years, including subdomains)
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Don't let the browser guess file types (stops content-sniffing attacks)
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Nobody may show this site inside a frame (clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  // Send only the domain, never full URLs, to other sites
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Turn off powerful browser features the site never uses
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), " +
      "hid=(), midi=(), display-capture=(), browsing-topics=(), interest-cohort=()",
  },
  // Isolate this site's windows from other sites' pop-ups
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig: NextConfig = {
  // don't advertise the framework in a response header
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // the contact endpoint's answers must never be cached anywhere
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
