import { LoginButton, LoginPanel } from "@exylia-webs/ui";
import { safeAdminRedirect } from "@exylia-webs/ui/admin/policy";
import { AuthFrame } from "@exylia-webs/ui/site";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { SITE } from "@/content/registry";
import { adminHead, useAdminText } from "@/lib/admin-text";

/** The super admin login: one Discord button. Anybody not in SUPER_ADMIN_DISCORD_IDS is told they have no access. */
export const Route = createFileRoute("/admin/login")({
  validateSearch: z.object({
    redirect: z.string().max(500).optional().catch(undefined),
    error: z.enum(["denied", "cancelled", "unconfigured", "failed"]).optional().catch(undefined),
  }),
  beforeLoad: ({ context, search }) => {
    // Any /admin path (with its query), not one route: `href`, which the typed options do not model.
    if (context.frame.admin) throw redirect({ href: safeAdminRedirect(search.redirect, "/admin/") } as never);
  },
  head: ({ matches }) => adminHead(matches, (a) => a.login.meta),
  component: AdminLogin,
});

function AdminLogin() {
  const search = Route.useSearch();
  const { lang } = Route.useRouteContext().frame;
  const t = useAdminText().login;
  const target = safeAdminRedirect(search.redirect, "/admin/");
  const lines = lang === "es" ? ["Cada plugin,", "*documentado*."] : ["Every plugin,", "*documented*."];
  return (
    <AuthFrame product="Docs" service="docs" lines={lines} lead={SITE.description[lang]}>
      <LoginPanel eyebrow={t.eyebrow} title={t.title} description={t.description} error={search.error} errors={t.errors} legal={false}>
        {/* A plain link: the start route answers with a redirect to Discord, so it must load whole. */}
        <LoginButton href={`/api/admin/auth/discord/?redirect=${encodeURIComponent(target)}`} provider="discord">
          {t.discord}
        </LoginButton>
      </LoginPanel>
    </AuthFrame>
  );
}
