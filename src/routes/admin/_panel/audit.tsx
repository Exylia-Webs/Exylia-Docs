import { AdminHeader, AuditTable, pageHref } from "@exylia-webs/ui/admin";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { adminHead, useAdminText } from "@/lib/admin-text";
import { getAudit } from "@/server/admin";

const href = (page: number) => pageHref("/admin/audit/", {}, page);

/**
 * Every change made from this panel, newest first, 50 a page: the rows from a server function, rendered
 * by `AuditTable`. Not the library's `AuditList`: that one reads its labels from use-intl messages, and
 * the Docs panel's words come from its own dictionaries (`useAdminText`).
 */
export const Route = createFileRoute("/admin/_panel/audit")({
  validateSearch: z.object({ page: z.coerce.number().int().min(1).optional().catch(undefined) }),
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const result = await getAudit({ data: deps });
    // A page past the end shows the last one, under its own URL.
    if (result.page !== deps.page) throw redirect({ to: "/admin/audit/", search: { page: result.page > 1 ? result.page : undefined } });
    return result;
  },
  head: ({ matches }) => adminHead(matches, (a) => a.audit.meta),
  component: Audit,
});

/** `settings.ai` -> the panel's `auditList.actions.settings.ai`, else the raw action. */
function lookup(tree: unknown, path: string): string | undefined {
  const value = path.split(".").reduce<unknown>((node, key) => (node && typeof node === "object" ? (node as Record<string, unknown>)[key] : undefined), tree);
  return typeof value === "string" ? value : undefined;
}

function Audit() {
  const { page, total, events } = Route.useLoaderData();
  const a = useAdminText();
  const targets: Record<string, string> = a.auditList.targets;
  return (
    <>
      <AdminHeader title={a.audit.title} description={a.audit.description} />
      <AuditTable
        actorHref="none"
        paging={{ page, total, href }}
        actionLabel={(action) => lookup(a.auditList.actions, action) ?? action}
        target={(e) => targets[e.targetLabel]}
        events={events.map((e) => ({ ...e, createdAt: new Date(e.createdAt), reason: null, actor: { id: e.actorId, username: e.actorName } }))}
      />
    </>
  );
}
