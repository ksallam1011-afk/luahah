import { defineMiddleware } from "astro:middleware";

/**
 * رؤوس أمان تُضاف لكل استجابة (صفحات + نقاط API).
 * Workers لا يقرأ ملف _headers الخاص بـ Pages، لذلك تُضبط هنا.
 */
const securityHeaders: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self' ws: wss: https:",
    "media-src 'self'",
    "object-src 'none'",
    "frame-src 'self' https://www.youtube-nocookie.com https://wa.me",
    "frame-ancestors 'self'",
    "form-action 'self' https://wa.me https://web.whatsapp.com",
    "base-uri 'self'",
  ].join("; "),
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();

  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }

  // صفحات المشرف والمستندات الخاصة: لا تُخزَّن في أي كاش.
  if (
    context.url.pathname.startsWith("/admin") ||
    context.url.pathname.startsWith("/manage/") ||
    context.url.pathname.startsWith("/admin-media/")
  ) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }

  return response;
});
