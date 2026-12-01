import { env } from "../../lib/cfenv.js";
import type { APIRoute } from "astro";
import { getUpload } from "../../lib/media.js";

export const GET: APIRoute = async ({ params }) => {
    const name = params.file || "";

  // لا تُخدَم صورة إلا إذا كانت مرتبطة بإعلان معتمد أو كانت صورة QR العامة.
  const qr = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'qr_image'").all()).results as Array<{ value: string }>;
  const isQr = qr[0]?.value === name;
  const linked = (
    await env.DB.prepare("SELECT 1 FROM listings WHERE plate_image = ? AND status = 'approved'").bind(name).all()
  ).results;
  if (!isQr && linked.length === 0) return new Response("Not found", { status: 404 });

  const file = await getUpload(env, name);
  if (!file) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
