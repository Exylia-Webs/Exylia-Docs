import { ScrollProgress } from "@exylia-webs/ui/site";
import { FrontShell } from "@exylia-webs/ui/front";
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { Sidebar } from "@/components/docs/Sidebar";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { toLang, type Lang } from "@/content/registry";
import { getPluginList, getPluginNav } from "@/server/docs";

/** Every page of one plugin's docs: header, sidebar, footer. */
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

  return (
    <FrontShell className="d-reading" header={<Nav lang={lang} />} footer={<Footer lang={lang} />}>
      <ScrollProgress />
      <div className="fx-wrap flex gap-10 pt-6 max-lg:pt-0">
        <Sidebar plugin={entry} sections={sections} lang={lang} />
        <div className="min-w-0 flex-1 pb-8">
          <Outlet />
        </div>
      </div>
      <AssistantLauncher lang={lang} plugin={entry.id} pluginName={entry.name} />
    </FrontShell>
  );
}
