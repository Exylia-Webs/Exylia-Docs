import { createFileRoute } from "@tanstack/react-router";
import { LANGS, type Lang } from "@/content/registry";
import { landingCard, pageCard, pluginCard } from "@/lib/og";

const ID = /^[a-z0-9-]{1,80}$/;
// The URL names no build, so not immutable. Cards change only per deploy and cost seconds of CPU to draw
// (resvg is synchronous): browsers keep them an hour, the edge a day.
const CACHE = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

/** `/<lang>/og/index.png`, `/<lang>/og/<plugin>.png`, `/<lang>/og/<plugin>/<slug>.png` (lib/og.tsx). Rendered on request. */
export const Route = createFileRoute("/$lang/og/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const lang = params.lang as Lang;
        const parts = (params._splat ?? "").split("/");
        const last = parts.at(-1) ?? "";
        if (!LANGS.includes(lang) || parts.length > 2 || !last.endsWith(".png")) return notFound();
        const ids = [...parts.slice(0, -1), last.slice(0, -4)];
        if (!ids.every((id) => ID.test(id))) return notFound();
        const card = ids.length === 2 ? pageCard(lang, ids[0], ids[1]) : ids[0] === "index" ? landingCard(lang) : pluginCard(lang, ids[0]);
        if (!card) return notFound();
        const res = await card;
        res.headers.set("Cache-Control", CACHE);
        return res;
      },
    },
  },
});

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
}
