import { createFileRoute } from "@tanstack/react-router";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { adminCookie, cookieOptions, publicUrl, revokeAdminSession } from "@/lib/admin-auth";

/** POST only (the shared user menu posts here; src/start.ts refuses a cross-site post). Revokes the row, so a copied cookie dies too. */
export const Route = createFileRoute("/api/admin/auth/logout")({
  server: {
    handlers: {
      POST: async () => {
        await revokeAdminSession(getCookie(adminCookie()));
        setCookie(adminCookie(), "", cookieOptions(0));
        return new Response(null, { status: 303, headers: { Location: new URL("/admin/login/", publicUrl()).toString() } });
      },
    },
  },
});
