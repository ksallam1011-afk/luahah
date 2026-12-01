const UPSTREAM = "https://luahah.ksallam1011.workers.dev";

export async function proxy(request: Request): Promise<Response> {
  const incoming = new URL(request.url);
  const target = new URL(incoming.pathname + incoming.search, UPSTREAM);

  const init: RequestInit = {
    method: request.method,
    headers: request.headers,
    redirect: "manual",
  };
  if (!["GET", "HEAD"].includes(request.method)) {
    init.body = await request.arrayBuffer();
  }

  const upstream = await fetch(target.toString(), init);
  const headers = new Headers(upstream.headers);

  // أي تحويل من الـ Worker يرجّع للينك القديم — نعيده للينك النظيف.
  const location = headers.get("location");
  if (location?.startsWith(UPSTREAM)) {
    headers.set("location", incoming.origin + location.slice(UPSTREAM.length));
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}
