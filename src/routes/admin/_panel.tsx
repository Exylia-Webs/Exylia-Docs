import { AppFrame, ErrorState, PageSkeleton, UserMenu } from "@exylia-webs/ui";
import { adminNav } from "@exylia-webs/ui/admin";
import { createFileRoute, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { useTranslations } from "use-intl";
import { LANGS } from "@/content/registry";
import { useAdminText } from "@/lib/admin-text";
import { FOLD_COOKIE, RAIL_COOKIE } from "@/server/admin";

/**
 * The super admin panel (as in Exylia-Utils): the shared AppFrame with one "Admin" group, the
 * product brand and a way back to the docs at the rail's head. Signed out goes to the login; the
 * server functions behind every page check the session and the id list again on their own.
 */
export const Route = createFileRoute("/admin/_panel")({
  beforeLoad: ({ context, location }) => {
    if (!context.frame.admin) throw redirect({ to: "/admin/login/", search: { redirect: location.pathname } });
    return { admin: context.frame.admin };
  },
  pendingComponent: PageSkeleton,
  errorComponent: PanelError,
  component: Panel,
});

function Panel() {
  const { admin, frame } = Route.useRouteContext();
  const a = useAdminText();
  const nav = useTranslations("ui.admin.nav");
  // The docs use trailing slashes, so the shared hrefs get one for the active state to match.
  const shared = adminNav(nav, { omit: ["workspaces", "activity", "accounts", "health", "ai"], product: [{ href: "/admin/usage", label: nav("ai"), icon: "ai" }] });
  const sections = [{ ...shared, items: shared.items.map((item) => ({ ...item, href: `${item.href}/` })) }];
  return (
    <AppFrame
      product="docs"
      locales={LANGS}
      nav={{ sections, collapsed: frame.rail, railCookie: RAIL_COOKIE, folded: frame.fold, foldCookie: FOLD_COOKIE }}
      // A plain link: the docs are another stylesheet and another world, so they load whole.
      back={{ href: "/", label: a.back, reload: true }}
      end={<UserMenu user={admin} locales={LANGS} logoutAction="/api/admin/auth/logout/" />}
    >
      <Outlet />
    </AppFrame>
  );
}

/** A query of an admin page failed: the design system's error state, with a fresh load as retry. */
function PanelError() {
  const router = useRouter();
  return <ErrorState bordered retry={() => router.invalidate()} />;
}
