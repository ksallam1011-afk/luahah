import { env } from "../../lib/cfenv.js";
import type { APIRoute } from "astro";
import { getSessionAdmin, adminCookieName } from "../../lib/auth.js";
import { getUpload } from "../../lib/media.js";

export const GET: APIRoute = async (context) => {
    const admin = await getSessionAdmin(env, context.cookies.get(adminCookieName)?.value);
  if (!admin) return new Response("Unauthorized", { status: 401 });

  // تأكد أن الملف مستند خاص بالفعل.
  const used = (
    await env.DB.prepare(
      "SELECT 1 FROM listings WHERE ownership_form = ? OR operator_proof = ? LIMIT 1",
    )
      .bind(context.params.file || "", context.params.file || "")
      .all()
  ).results;
  if (used.length === 0) return new Response("Not found", { status: 404 });

  const file = await getUpload(env, context.params.file || "");
  if (!file) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
};
