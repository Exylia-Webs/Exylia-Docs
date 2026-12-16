import { AdminOverview, aiStatus, SettingsStatus } from "@exylia-webs/ui/admin";
import { createFileRoute } from "@tanstack/react-router";
import { useFormatter } from "use-intl";
import { fill } from "@/content/admin";
import { adminHead, useAdminText } from "@/lib/admin-text";
import { getOverview } from "@/server/admin";

/** The assistant this month at a glance, and what needs a look. */
export const Route = createFileRoute("/admin/_panel/")({
  loader: () => getOverview(),
  head: ({ matches }) => adminHead(matches, (a) => a.overview.meta),
  component: Overview,
});

function Overview() {
  const { month, ai, totals } = Route.useLoaderData();
  const a = useAdminText();
  const format = useFormatter();
  const t = a.overview;
  const status = aiStatus(ai);
  const alerts = [
    { count: status === "on" && totals.tokens >= ai.monthlyTokens ? 1 : 0, label: t.alerts.spent, href: "/admin/settings/answers/" },
    { count: totals.quotaHits, label: t.alerts.quota, href: "/admin/usage/" },
    { count: status !== "on" ? 1 : 0, label: status === "off" ? t.alerts.aiOff : t.alerts.aiIncomplete, href: "/admin/settings/" },
  ];
  return (
    <AdminOverview
      title={t.title}
      description={
        <span className="flex flex-wrap items-center gap-2">
          {fill(t.description, { month })}
          <SettingsStatus status={status}>{fill(a.settings.ai.status[status], { model: `${ai.provider}:${ai.model}` })}</SettingsStatus>
        </span>
      }
      facts={[
        { label: t.calls, value: format.number(totals.calls) },
        { label: t.tokens, value: format.number(totals.tokens) },
        { label: t.hits, value: format.number(totals.quotaHits) },
        { label: t.cap, value: format.number(ai.monthlyTokens) },
      ]}
      alerts={alerts}
    />
  );
}
