import { ICONS } from "@exylia-webs/ui";
import { AdminHeader, AdminTable, LimitBar } from "@exylia-webs/ui/admin";
import { createFileRoute } from "@tanstack/react-router";
import { useFormatter } from "use-intl";
import { fill } from "@/content/admin";
import { adminHead, useAdminText } from "@/lib/admin-text";
import { getUsage } from "@/server/admin";

/** The assistant's use each day this month (at most 31 rows, so no pages), against the monthly cap. */
export const Route = createFileRoute("/admin/_panel/usage")({
  loader: () => getUsage(),
  head: ({ matches }) => adminHead(matches, (a) => a.usage.meta),
  component: Usage,
});

function Usage() {
  const { month, cap, imported, days } = Route.useLoaderData();
  const t = useAdminText().usage;
  const format = useFormatter();
  const n = (value: number) => format.number(value);
  return (
    <>
      <AdminHeader title={t.title} description={fill(t.description, { month })} />
      <AdminTable
        empty={{ icon: ICONS.ai, title: t.emptyTitle, description: t.emptyDescription }}
        columns={[
          { key: "day", header: t.day, mobile: "title", className: "whitespace-nowrap" },
          { key: "tokens", header: t.tokens, className: "tabular" },
          { key: "sofar", header: t.sofar },
          { key: "calls", header: t.calls, className: "tabular" },
          { key: "hits", header: t.hits, className: "tabular" },
        ]}
        rows={days.map((row) => ({
          id: row.day,
          cells: {
            day: format.dateTime(new Date(row.day), { day: "numeric", month: "short", weekday: "short" }),
            tokens: n(row.tokens),
            sofar: <LimitBar value={row.sofar} limit={cap} />,
            calls: n(row.calls),
            hits: row.quotaHits ? <span className="text-warn">{n(row.quotaHits)}</span> : n(0),
          },
        }))}
      />
      {imported > 0 ? <p className="mt-3 text-ui-sm text-ink-4">{fill(t.imported, { tokens: n(imported) })}</p> : null}
    </>
  );
}
