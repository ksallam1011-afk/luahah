import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /admin-media/",
    "Disallow: /manage/",
    "Disallow: /add",
    "",
    site ? `Sitemap: ${new URL("sitemap-index.xml", site).href}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
