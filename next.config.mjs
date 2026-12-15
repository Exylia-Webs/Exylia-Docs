import createNextIntlPlugin from "next-intl/plugin";
import { withExyliaNext } from "@exylia-webs/ui/compat/next/config";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Served by `next start` (the assistant's API route, the admin panel); every docs page is still
  // prerendered at build time.
  // Plugin banners are 2400x1200 originals in the S3 bucket: the optimizer sends the width a slot needs.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "s3.exylia.net", pathname: "/exylia-plugins/public/**" }],
    formats: ["image/webp"],
    minimumCacheTTL: 31536000,
    // The banners are rendered at 72-1100 px; nothing else goes through the optimizer.
    deviceSizes: [640, 1080, 1200],
    imageSizes: [144, 256, 380, 760],
    qualities: [40, 70],
  },
  // Coolify's Traefik already gzips every response; compressing in Node too only burns the event loop.
  compress: false,
  trailingSlash: true,
  // The design system ships TypeScript source.
  transpilePackages: ["@exylia-webs/ui"],
  // `next dev` blocks its scripts for hosts other than localhost; list the LAN address to review from another machine.
  allowedDevOrigins: (process.env.ALLOWED_DEV_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean),
  // Pull only the modules a page imports from the barrel (CookieConsent), not the whole design system.
  experimental: { optimizePackageImports: ["@exylia-webs/ui"] },

  // What nginx did in front of the static export.
  async redirects() {
    return [
      // The root belongs to no language: a real HTTP redirect, so a crawler never sees an empty
      // page that only redirects in JavaScript. Googlebot sends no Accept-Language and lands on /en/.
      { source: "/", has: [{ type: "header", key: "accept-language", value: "[eE][sS](?:[-,;].*)?" }], destination: "/es/", permanent: false },
      { source: "/", destination: "/en/", permanent: false },
      // Old links without a language segment.
      { source: "/docs/:path*", destination: "/en/docs/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // Not hashed, but only a deploy changes them: an hour in the browser, then revalidated (ETag).
      // The search index is 1.7 MB, fetched on the first search of every visit without this.
      ...["/:lang/search-index.json", "/:lang/og/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      })),
    ];
  },
};

// next-intl only serves the admin panel (the design system's strings); the docs never call it.
export default withExyliaNext(createNextIntlPlugin("./src/i18n/request.ts")(nextConfig));
