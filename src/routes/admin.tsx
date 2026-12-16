import { TooltipProvider } from "@exylia-webs/ui";
import { loadUiMessages } from "@exylia-webs/ui/messages/load";
import { RootProviders } from "@exylia-webs/ui/start";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { adminDict, adminStrings } from "@/content/admin";
import { getAdminFrame } from "@/server/admin";

type Frame = Awaited<ReturnType<typeof getAdminFrame>>;

const readCookie = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1];

// The frame is read once per page load; later client navigations reuse it, so a click waits on one
// request (the page's own), not two. Signing in or out is a full page load. The language and the
// rail follow their cookies (the user menu writes them and refreshes the router). Every server
// function checks the session itself, whatever this copy says.
let known: Frame | null = null;

async function frame(pathname: string): Promise<Frame> {
  if (typeof document === "undefined") return getAdminFrame();
  // On the login page the session may be gone (or new): ask the server again.
  if (!known || pathname.startsWith("/admin/login")) known = await getAdminFrame();
  const lang = readCookie("NEXT_LOCALE");
  return { ...known, lang: lang === "en" || lang === "es" ? lang : known.lang, rail: readCookie("docs_admin_rail") === "1" };
}

/**
 * Everything under /admin: never prerendered, never indexed. The reader's language (shared cookie,
 * else the browser's) with the library's strings and the panel's own; who may see a page is
 * checked by the panel's layout and again by every server function.
 */
export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => ({ frame: await frame(location.pathname) }),
  loader: async ({ context }) => {
    const lang = context.frame.lang;
    return { lang, ui: await loadUiMessages(lang), a: adminStrings(adminDict, lang) };
  },
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: AdminRoot,
});

function AdminRoot() {
  const { lang, ui, a } = Route.useLoaderData();
  return (
    // `admin` feeds the shared settings components (they read `admin.settings.*`).
    <RootProviders locale={lang} messages={{ ui, admin: a }} product="docs" cookie={false}>
      <TooltipProvider>
        <Outlet />
      </TooltipProvider>
    </RootProviders>
  );
}
