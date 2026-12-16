import { createFileRoute } from "@tanstack/react-router";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { safeAdminRedirect } from "@exylia-webs/ui/admin/policy";
import { adminCookie, ADMIN_SESSION_TTL_MS, completeLogin, cookieOptions, createAdminSession, publicUrl, readState, stateCookie } from "@/lib/admin-auth";

/** Discord sends the admin back here: a session for a super admin, "no access" for anybody else. */
export const Route = createFileRoute("/api/admin/auth/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const base = publicUrl();
        const stored = readState(getCookie(stateCookie()));
        let target = new URL("/admin/login/?error=failed", base);
        if (url.searchParams.get("error")) {
          target = new URL("/admin/login/?error=cancelled", base);
        } else {
          try {
            const user = await completeLogin(stored, url.searchParams.get("state"), url.searchParams.get("code"));
            const token = await createAdminSession(user);
            if (token) setCookie(adminCookie(), token, cookieOptions(ADMIN_SESSION_TTL_MS));
            target = new URL(token ? safeAdminRedirect(stored?.redirectTo, "/admin/") : "/admin/login/?error=denied", base);
          } catch (error) {
            console.warn("admin login failed", error instanceof Error ? error.message : error);
          }
        }
        // The state is single use whatever happened.
        setCookie(stateCookie(), "", cookieOptions(0));
        return new Response(null, { status: 307, headers: { Location: target.toString(), "Cache-Control": "no-store" } });
      },
    },
  },
});
