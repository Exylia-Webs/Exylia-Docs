import { createFileRoute } from "@tanstack/react-router";
import { getPlugin, LANGS, SITE, type Lang } from "@/content/registry";
import { toPlainText } from "@/lib/assistant/docs-tools";
import { getNav, readDoc } from "@/lib/docs";

/** One plugin's whole documentation as Markdown, in reading order, for outside models and crawlers. Prerendered. */
export const Route = createFileRoute("/$lang/docs/$plugin/llms.txt")({
  server: {
    handlers: {
      GET: ({ params }) => {
        const lang = params.lang as Lang;
        const entry = getPlugin(params.plugin);
        if (!LANGS.includes(lang) || !entry?.nav.length) return new Response("Not found", { status: 404 });
        const pages = getNav(entry.id, lang).flatMap((section) =>
          section.pages.map((meta) => {
            const doc = readDoc(meta.plugin, lang, meta.slug);
            const url = `${SITE.url}/${lang}/docs/${meta.plugin}/${meta.slug}/`;
            return doc ? `# ${doc.title}\n\nSection: ${section.label} · ${url}\n\n${doc.description}\n\n${toPlainText(doc.body, lang, meta.plugin)}` : "";
          }),
        );
        const head = `# ${entry.name} ${entry.version}\n\n> ${entry.summary[lang]}\n\nMinecraft ${entry.minecraft}.`;
        return new Response([head, ...pages].join("\n\n---\n\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
      },
    },
  },
});
