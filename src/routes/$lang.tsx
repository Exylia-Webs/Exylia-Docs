import { pickMessages } from "@exylia-webs/ui/i18n";
import { loadUiMessages } from "@exylia-webs/ui/messages/load";
import { RootProviders } from "@exylia-webs/ui/start";
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { pick } from "@/content/pick";
import { LANGS, type Lang } from "@/content/registry";

/** The `ui` strings the public pages' client components read (language menu, theme, search, copy buttons, toasts, states); the rest of the catalogue stays out of the HTML. */
const CLIENT_UI = ["language", "rail", "theme", "inputs", "copy", "display", "announcement", "toast", "emptyState", "errorState", "routeError", "notFound", "footer", "front"] as const;

/** Every page under a language: its providers, with only this language's library strings. */
export const Route = createFileRoute("/$lang")({
  beforeLoad: ({ params }) => {
    if (!LANGS.includes(params.lang as Lang)) throw notFound();
  },
  // Only this language's words (the library's and the site's): they ride in the page's data, and the
  // two-language dictionary loads only when a client navigation switches language.
  loader: async ({ params }) => {
    const [ui, { dict }] = await Promise.all([loadUiMessages(params.lang), import("@/content/dictionary")]);
    return { ui: pickMessages(ui, CLIENT_UI), d: pick(dict, params.lang as Lang) };
  },
  staleTime: Number.POSITIVE_INFINITY,
  component: LangLayout,
});

function LangLayout() {
  const { lang } = Route.useParams();
  const { ui } = Route.useLoaderData();
  return (
    <RootProviders
      locale={lang}
      messages={{ ui }}
      product="docs"
      analytics={{ gaId: import.meta.env.NEXT_PUBLIC_GA_ID, clarityId: import.meta.env.NEXT_PUBLIC_CLARITY_ID }}
      // The cookie statement is the hub's (the docs collect nothing beyond it).
      cookie={{ policyHref: `https://hub.exylia.net/${lang}/legal/cookies` }}
    >
      <Outlet />
    </RootProviders>
  );
}
