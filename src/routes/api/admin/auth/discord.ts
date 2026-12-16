import { createFileRoute } from "@tanstack/react-router";
import { setCookie } from "@tanstack/react-start/server";
import { safeAdminRedirect } from "@exylia-webs/ui/admin/policy";
import { authorizationUrl, cookieOptions, discordConfigured, publicUrl, STATE_TTL_MS, stateCookie } from "@/lib/admin-auth";

/** Starts the super admin login: off to Discord with a fresh state and PKCE verifier in a cookie. */
export const Route = createFileRoute("/api/admin/auth/discord")({
  server: {
    handlers: {
      GET: ({ request }) => {
        if (!discordConfigured()) return Response.redirect(new URL("/admin/login/?error=unconfigured", publicUrl()), 307);
        const { url, cookie } = authorizationUrl(safeAdminRedirect(new URL(request.url).searchParams.get("redirect"), "/admin/"));
        setCookie(stateCookie(), cookie, cookieOptions(STATE_TTL_MS));
        return new Response(null, { status: 307, headers: { Location: url, "Cache-Control": "no-store" } });
      },
    },
  },
});
