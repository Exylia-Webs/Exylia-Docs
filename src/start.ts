import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

// Writes (admin server functions, sign out) must come from this site's own pages. SameSite=Lax already
// keeps the session cookie off cross-site posts; this refuses them outright. The public assistant
// checks its own origin (lib/assistant/guard sameOrigin) and answers JSON errors, so it is left out.
const csrf = createCsrfMiddleware({
  filter: ({ request }) => request.method !== "GET" && request.method !== "HEAD" && !new URL(request.url).pathname.startsWith("/api/assistant"),
});

export const startInstance = createStart(() => ({ requestMiddleware: [csrf] }));
