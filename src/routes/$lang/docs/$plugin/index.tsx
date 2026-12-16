import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { PluginOverview } from "@/components/docs/PluginOverview";
import { MobileNav } from "@/components/docs/Sidebar";
import { LANGS, toLang, type Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import { MISSING, seo } from "@/seo";
import type { PluginCard } from "@/server/docs";

const layout = getRouteApi("/$lang/docs/$plugin");

/** A plugin's front page: what it is, where to start, every chapter. Its data is the layout's (card and sidebar). */
export const Route = createFileRoute("/$lang/docs/$plugin/")({
  head: ({ params, matches }) => {
    const nav = matches.find((m) => (m.routeId as string) === "/$lang/docs/$plugin")?.loaderData as { plugin: PluginCard } | undefined;
    if (!nav) return MISSING;
    const lang = toLang(params.lang);
    return seo({
      lang,
      paths: Object.fromEntries(LANGS.map((l) => [l, `/${l}/docs/${nav.plugin.id}/`])) as Record<Lang, string>,
      title: nav.plugin.name,
      description: nav.plugin.summary,
      image: `/${lang}/og/${nav.plugin.id}.png`,
    });
  },
  component: OverviewPage,
});

function OverviewPage() {
  const lang = toLang(Route.useParams().lang);
  const { plugin, sections } = layout.useLoaderData();
  const first = sections[0]?.pages[0];
  return (
    <>
      <MobileNav plugin={plugin} sections={sections} title={useDict().docs.index} lang={lang} />
      <PluginOverview plugin={plugin} sections={sections} lang={lang} firstHref={first ? `/${lang}/docs/${plugin.id}/${first.slug}/` : `/${lang}/docs/${plugin.id}/`} />
    </>
  );
}
