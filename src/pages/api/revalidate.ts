import type { APIRoute } from "astro";
import { clearCmsCache } from "../../lib/cms";

export const prerender = false;

interface RevalidatePayload {
  secret?: string;
  slug?: string;
  path?: string;
}

const json = (body: unknown, status: number): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

/**
 * POST /api/revalidate
 * Body: { "secret": "...", "slug": "product-slug" } or { "path": "/news/" }.
 * Clears the in-memory REST cache so the next request fetches fresh WP data.
 */
export const POST: APIRoute = async ({ request }) => {
  let payload: RevalidatePayload;
  try {
    payload = (await request.json()) as RevalidatePayload;
  } catch {
    return json({ ok: false, error: "Invalid JSON body" }, 400);
  }

  const candidates = [
    typeof process !== "undefined" ? process.env.OPD_REVALIDATE_SECRET : undefined,
    import.meta.env.OPD_REVALIDATE_SECRET as string | undefined,
  ].filter((value): value is string => Boolean(value));

  if (candidates.length === 0 || !payload.secret || !candidates.includes(payload.secret)) {
    return json({ ok: false, error: "Unauthorized" }, 401);
  }

  const target = payload.slug ?? payload.path;
  if (!target) {
    return json({ ok: false, error: "Missing slug or path" }, 400);
  }

  const cleared = clearCmsCache(target);
  return json({ ok: true, target, cleared }, 200);
};
