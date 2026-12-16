import { AccentStyle, SERVICE_ACCENTS } from "@exylia-webs/ui";
import { RootShell, rootLinks } from "@exylia-webs/ui/start";
import { createRootRoute, Outlet, useParams, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { DEFAULT_LANG, toLang } from "@/content/registry";
import css from "@/styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    links: [
      ...rootLinks(),
      { rel: "stylesheet", href: css },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/icon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-icon.png" },
    ],
  }),
  shellComponent: Shell,
  component: Outlet,
});

/** The document; its language is the route's (`/es`, `/en`), or the admin reader's, so the server already writes the right one. */
function Shell({ children }: { children: ReactNode }) {
  const { lang } = useParams({ strict: false });
  const adminLang = useRouterState({ select: (s) => (s.matches.find((m) => m.routeId === "/admin")?.loaderData as { lang?: string } | undefined)?.lang });
  return (
    <RootShell lang={lang ? toLang(lang) : adminLang ? toLang(adminLang) : DEFAULT_LANG}>
      <AccentStyle color={SERVICE_ACCENTS.docs.fill} />
      {children}
    </RootShell>
  );
}
