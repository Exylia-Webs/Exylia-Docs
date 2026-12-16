import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/components/NotFound";

/** Prerendered to /404/index.html: the answer for any path that is not a page. */
export const Route = createFileRoute("/404")({
  head: () => ({ meta: [{ title: "404 — Exylia Docs" }, { name: "robots", content: "noindex" }, { name: "exylia-page", content: "404" }] }),
  component: NotFound,
});
