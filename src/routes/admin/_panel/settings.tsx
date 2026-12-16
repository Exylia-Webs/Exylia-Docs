import { ICONS, SettingsSkeleton } from "@exylia-webs/ui";
import { aiStatus, PlatformSettingsShell, SettingsStatus } from "@exylia-webs/ui/admin";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { fill } from "@/content/admin";
import { useAdminText } from "@/lib/admin-text";
import { getSettings } from "@/server/admin";

/**
 * Platform settings, stored in the database (lib/platform.ts): changes apply within seconds, with
 * no environment edit and no restart. The hero, then the page list beside (or above, on a phone) the open page.
 */
export const Route = createFileRoute("/admin/_panel/settings")({
  loader: () => getSettings(),
  pendingComponent: () => <SettingsSkeleton rows={5} />,
  component: Settings,
});

function Settings() {
  const { ai, updatedAt, editor } = Route.useLoaderData();
  const t = useAdminText().settings;
  const base = "/admin/settings/";
  const status = aiStatus(ai);
  return (
    <PlatformSettingsShell
      groups={[
        {
          title: t.nav.ai,
          items: [
            { href: base, exact: true, label: t.ai.title, icon: ICONS.ai },
            { href: `${base}answers/`, label: t.answers.title, icon: ICONS.sliders },
          ],
        },
      ]}
      facts={[{ label: t.ai.title, value: <SettingsStatus status={status}>{fill(t.ai.status[status], { model: `${ai.provider}:${ai.model}` })}</SettingsStatus> }]}
      updatedAt={updatedAt ? new Date(updatedAt) : null}
      editor={editor}
      storageKey="docs:admin-settings-nav"
    >
      <Outlet />
    </PlatformSettingsShell>
  );
}
