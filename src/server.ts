import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { contentSecurityPolicy } from "@/lib/csp";

// Responses rendered on request (admin, 404s, assistant, OG cards, server functions). Prerendered files never
// reach this: the UI's serve.mjs answers them with the same baseline headers and their own CSP <meta>.
const BASELINE = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};
const FRAMES = "frame-ancestors 'self'";
// The panel and its sign-in routes and server functions: per user, never stored by anyone.
const PRIVATE = /^\/(admin|api\/admin|_serverFn)(\/|$)/;

export default createServerEntry({
  async fetch(request, opts) {
    const response = await handler.fetch(request, opts);
    const { pathname } = new URL(request.url);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(BASELINE)) headers.set(name, value);
    if (process.env.NODE_ENV === "production") headers.set("Strict-Transport-Security", "max-age=31536000");
    if (PRIVATE.test(pathname)) {
      headers.set("Cache-Control", "private, no-store");
      headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    if (!headers.get("content-type")?.startsWith("text/html")) {
      headers.set("Content-Security-Policy", FRAMES);
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
    // A page rendered on request (404, admin) revalidates like the prerendered ones.
    if (!headers.has("Cache-Control")) headers.set("Cache-Control", "no-cache");
    // The whole page is needed to hash its inline scripts. Dev serves Vite's own inline scripts: production only.
    const html = await response.text();
    headers.set("Content-Security-Policy", process.env.NODE_ENV === "production" ? `${contentSecurityPolicy(html)}; ${FRAMES}` : FRAMES);
    headers.delete("content-length");
    return new Response(html, { status: response.status, statusText: response.statusText, headers });
  },
});
