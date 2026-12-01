import { env } from "../../../lib/cfenv.js";
import type { APIRoute } from "astro";
import { getUpload } from "../../../lib/media.js";

export const GET: APIRoute = async ({ params }) => {
    const name = params.file || "";
  const qr = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'qr_image'").all()).results as Array<{ value: string }>;
  if (qr[0]?.value !== name) return new Response("Not found", { status: 404 });
  const file = await getUpload(env, name);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
