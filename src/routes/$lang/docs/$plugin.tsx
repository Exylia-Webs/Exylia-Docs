import { ScrollProgress } from "@exylia-webs/ui/site";
import { createFileRoute, notFound, Outlet, useLocation } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { Sidebar } from "@/components/docs/Sidebar";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { toLang, type Lang } from "@/content/registry";
import { TINTS } from "@/content/tints";
import { getPluginList, getPluginNav } from "@/server/docs";

/** Every page of one plugin's docs: header, sidebar, the plugin's tint, footer. */
export const Route = createFileRoute("/$lang/docs/$plugin")({
  loader: async ({ params }) => {
    const lang = params.lang as Lang;
    // The switcher's list is fetched on demand; calling it here during the prerender is what writes
    // its static file (not returned, so it stays out of the page).
    const [nav] = await Promise.all([getPluginNav({ data: { lang, plugin: params.plugin } }), import.meta.env.SSR ? getPluginList({ data: { lang } }) : null]);
    if (!nav) throw notFound();
    return nav;
  },
  // Content changes only with a deploy, which reloads the page.
  staleTime: Number.POSITIVE_INFINITY,
  component: DocsLayout,
});

function DocsLayout() {
  const params = Route.useParams();
  const lang = toLang(params.lang);
  const { plugin: entry, sections } = Route.useLoaderData();
  // Remounts on every page change, so each page arrives with .page-in (styles.css).
  const pathname = useLocation({ select: (l) => l.pathname });

  return (
    <div style={{ "--tint": TINTS[entry.id] ?? "123 198 230" } as CSSProperties}>
      <ScrollProgress />
      <Nav lang={lang} />

      {/* The plugin's own colour, from its banner (scripts/tints.py), behind the top of every page. */}
      <div aria-hidden className="tint-wash is-docs" />

      <div className="relative z-[1] mx-auto flex w-full max-w-docs gap-10 px-6 pt-[112px]">
        <Sidebar plugin={entry} sections={sections} lang={lang} />
        <main className="min-w-0 flex-1 pb-8">
          <div key={pathname} className="page-in">
            <Outlet />
          </div>
        </main>
      </div>

      <div className="relative z-[1]">
        <Footer lang={lang} tinted />
      </div>
      <AssistantLauncher lang={lang} plugin={entry.id} pluginName={entry.name} />
    </div>
  );
}
