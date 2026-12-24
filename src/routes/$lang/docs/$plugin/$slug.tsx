import { createFileRoute, getRouteApi, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useEffect } from "react";
import { DocHeader } from "@/components/docs/DocHeader";
import { Mdx } from "@/components/docs/Mdx";
import { Pager } from "@/components/docs/Pager";
import { KeyNav, ReadMarker } from "@/components/docs/Reading";
import { MobileNav } from "@/components/docs/Sidebar";
import { InlineToc, Toc } from "@/components/docs/Toc";
import { useDict } from "@/content/useDict";
import { SITE, toLang, type Lang } from "@/content/registry";
import type { DocMeta } from "@/lib/docs";
import { remember } from "@/lib/recent";
import { MISSING, seo } from "@/seo";
import { getDocPage, type PluginCard } from "@/server/docs";

const layout = getRouteApi("/$lang/docs/$plugin");

/** Only configuration pages have one: its code loads on those pages alone (still in the prerendered HTML). */
const ConfigExplorer = lazy(() => import("@/components/docs/ConfigExplorer").then((m) => ({ default: m.ConfigExplorer })));

export const Route = createFileRoute("/$lang/docs/$plugin/$slug")({
  loader: async ({ params }) => {
    const page = await getDocPage({ data: { lang: params.lang as Lang, plugin: params.plugin, slug: params.slug } });
    if (!page) throw notFound();
    return page;
  },
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ loaderData, params, matches }) => {
    const plugin = matches.find((m) => (m.routeId as string) === "/$lang/docs/$plugin")?.loaderData as { plugin: PluginCard } | undefined;
    if (!loaderData || !plugin) return MISSING;
    const { doc, paths } = loaderData;
    return seo({
      lang: toLang(params.lang),
      paths,
      title: `${doc.title} — ${plugin.plugin.name}`,
      description: doc.description || plugin.plugin.summary,
      image: `/${params.lang}/og/${plugin.plugin.id}/${doc.slug}.png`,
    });
  },
  component: DocPage,
});

function DocPage() {
  const d = useDict();
  const params = Route.useParams();
  const lang = toLang(params.lang);
  const { plugin: entry, sections } = layout.useLoaderData();
  const { doc, tree, previous, next, index, total, minutes, markdown, explorer } = Route.useLoaderData();
  useEffect(() => remember({ href: `/${lang}/docs/${entry.id}/${doc.slug}/`, title: doc.title, plugin: entry.name }), [lang, entry, doc]);
  const to = (d: DocMeta | null) => (d ? `/${lang}/docs/${d.plugin}/${d.slug}/` : undefined);

  return (
    <>
      <MobileNav plugin={entry} sections={sections} title={doc.title} lang={lang} />

      <div className="flex gap-12">
        <article data-doc className="min-w-0 max-w-4xl flex-1 pb-4 2xl:max-w-[68rem]">
          <KeyNav previous={to(previous)} next={to(next)} />
          <DocHeader
            lang={lang}
            plugin={{ id: entry.id, name: entry.name }}
            group={doc.group || entry.name}
            title={doc.title}
            description={doc.description}
            badge={doc.badge}
            updated={doc.updated}
            minutes={minutes}
            index={index}
            total={total}
            markdown={markdown}
          />

          <InlineToc headings={doc.headings} />

          <div>
            {explorer && (
              <Suspense fallback={null}>
                <ConfigExplorer files={explorer} lang={lang} />
              </Suspense>
            )}
            <div className="prose-docs">
              <Mdx tree={tree} lang={lang} />
            </div>
          </div>

          <ReadMarker plugin={entry.id} id={doc.id} />
          <Pager previous={previous} next={next} lang={lang} />

          <p className="mt-10 text-ui-sm text-ink-3">
            {d.docs.missing}{" "}
            <a
              href={SITE.discord}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-2 underline decoration-line-2 underline-offset-4 transition-colors hover:text-ink"
            >
              {d.docs.missingLink}
            </a>
          </p>
          <p className="mt-2 text-ui-sm text-ink-3">{d.nav.aiNotice}</p>
        </article>

        <Toc headings={doc.headings} minutes={minutes} lang={lang} />
      </div>
    </>
  );
}
