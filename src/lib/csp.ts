import { createHash } from "node:crypto";

// One policy for every page, prerendered (scripts/csp.mjs puts it in a <meta>) or rendered on request
// (src/server.ts sends it as a header). Plain TypeScript with no aliases: node runs it as is from the build script.

const ANALYTICS = {
  script: ["https://www.googletagmanager.com", "https://www.clarity.ms", "https://scripts.clarity.ms"],
  connect: ["https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com", "https://stats.g.doubleclick.net", "https://www.google.com", "https://*.clarity.ms"],
};

// Executable inline scripts only: JSON-LD and other data blocks never run.
const INLINE = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;
const runs = (attrs: string) => !/\btype=["']?(?!module|text\/javascript)[^"'\s>]+/.test(attrs);

/**
 * The page's own inline scripts (hydration data, the theme script) are allowed by their sha256 and every
 * other inline script is refused; external scripts come only from this origin and the analytics hosts the
 * cookie banner loads after consent. frame-ancestors is left to the header (a <meta> cannot carry it).
 */
export function contentSecurityPolicy(html: string): string {
  const hashes = new Set<string>();
  for (const [, attrs = "", body = ""] of html.matchAll(INLINE)) {
    if (runs(attrs) && body.trim()) hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
  return [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(" ")} ${ANALYTICS.script.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${ANALYTICS.connect.join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}
