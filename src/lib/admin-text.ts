import { getRouteApi } from "@tanstack/react-router";
import { adminDict, adminStrings } from "@/content/admin";
import { SITE } from "@/content/registry";

export type AdminText = ReturnType<typeof adminStrings<typeof adminDict>>;

const admin = getRouteApi("/admin");

/** The panel's strings in the reader's language (the /admin route loads them once). */
export const useAdminText = () => admin.useLoaderData().a;

/** A page's head: its title from the panel's strings, never indexed. */
export function adminHead(matches: { routeId: string; loaderData?: unknown }[], title: (a: AdminText) => string) {
  const a = (matches.find((match) => match.routeId === "/admin")?.loaderData as { a?: AdminText } | undefined)?.a;
  return { meta: [{ title: a ? `${title(a)} — ${SITE.name}` : SITE.name }, { name: "robots", content: "noindex, nofollow" }] };
}
