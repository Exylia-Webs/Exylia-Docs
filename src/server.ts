import { quietClientAborts, secureResponse } from "@exylia-webs/ui/start/server";
import { createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server";
import { createServerEntry } from "@tanstack/react-start/server-entry";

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

// Start's handler itself, not the default entry: that one wraps it in its own createServerEntry, which logs a
// reader's hang-up (the request's abort, rethrown by Start) as an error before quietClientAborts can see it.
const startFetch = createStartHandler(defaultStreamHandler);

export default createServerEntry({
  fetch: quietClientAborts(async (request: Request, opts?: Parameters<typeof startFetch>[1]) => {
    const response = await startFetch(request, opts);
    const { pathname } = new URL(request.url);
    const headers: Record<string, string> = { ...BASELINE, "Content-Security-Policy": FRAMES };
    if (process.env.NODE_ENV === "production") headers["Strict-Transport-Security"] = "max-age=31536000";
    if (PRIVATE.test(pathname)) {
      headers["Cache-Control"] = "private, no-store";
      headers["X-Robots-Tag"] = "noindex, nofollow";
    }
    // A page rendered on request (404, admin) revalidates like the prerendered ones. Its CSP replaces the
    // frames-only one in production (dev serves Vite's own inline scripts).
    const cached = headers["Cache-Control"] ?? response.headers.get("Cache-Control");
    return secureResponse(response, { headers, page: cached ? {} : { "Cache-Control": "no-cache" }, replace: { "frame-ancestors": ["'self'"] } });
  }),
});
