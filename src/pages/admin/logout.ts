import { env } from "../../lib/cfenv.js";
import type { APIRoute } from "astro";
import { destroySession, adminCookieName } from "../../lib/auth.js";

export const POST: APIRoute = async ({ cookies, redirect }) => {
    await destroySession(env, cookies.get(adminCookieName)?.value);
  cookies.delete(adminCookieName, { path: "/" });
  return redirect("/admin/login", 302);
};
