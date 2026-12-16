import { createFileRoute } from "@tanstack/react-router";
import { LANGS, type Lang } from "@/content/registry";
import { buildSearchIndex } from "@/lib/docs";

/**
 * One search index per language, prerendered as a static JSON file: downloaded once, the first
 * time search opens, instead of riding in every page.
 */
export const Route = createFileRoute("/$lang/search-index.json")({
  server: {
    handlers: {
      GET: ({ params }) => (LANGS.includes(params.lang as Lang) ? Response.json(buildSearchIndex(params.lang as Lang)) : new Response("Not found", { status: 404 })),
    },
  },
});
