import { createFileRoute, redirect } from "@tanstack/react-router";
import { DEFAULT_LANG } from "@/content/registry";
import { detectLang } from "@/lib/lang";

/**
 * `/` belongs to no language. The server answers with a real redirect (a crawler never sees an
 * empty page): Spanish when the browser asks for it first, English otherwise. A client navigation
 * to `/` uses the reader's remembered choice, then the browser's languages.
 */
export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const lang = /^es(?:[-,;]|$)/i.test(request.headers.get("accept-language") ?? "") ? "es" : DEFAULT_LANG;
        return new Response(null, { status: 307, headers: { location: `/${lang}/`, vary: "Accept-Language", "cache-control": "private, no-store" } });
      },
    },
  },
  beforeLoad: () => {
    throw redirect({ to: "/$lang/", params: { lang: typeof window === "undefined" ? DEFAULT_LANG : detectLang() } });
  },
});
