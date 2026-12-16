import { createFileRoute } from "@tanstack/react-router";
import { DEFAULT_LANG } from "@/content/registry";

/** Old links without a language segment (`/docs/exyliaffa/...`): permanently to the English page. */
export const Route = createFileRoute("/docs/$")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url);
        return new Response(null, { status: 308, headers: { location: `/${DEFAULT_LANG}${url.pathname}${url.search}` } });
      },
    },
  },
});
