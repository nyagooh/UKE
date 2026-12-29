import { json, now, sameSecret, type Env } from "./env";

/** Marks a code as used. Only the first try can succeed, even if two arrive at the same moment. */
export async function redeem(env: Env, code: string, orderRef: string) {
  const { meta } = await env.DB.prepare("UPDATE codes SET redeemed_at = ?, order_ref = ? WHERE code = ? AND redeemed_at IS NULL")
    .bind(now(), orderRef || null, code)
    .run();
  return meta.changes > 0;
}

/** For the ticketing platform:
 *  POST /api/codes/check  { code }             is it valid, and how much is it worth?
 *  POST /api/codes/redeem { code, order_ref }  use it up. Asking again with the same order_ref is safe. */
export async function codesApi(req: Request, env: Env, path: string): Promise<Response> {
  if (!env.TICKET_API_KEY) return json({ error: "Not found." }, 404);
  if (!(await sameSecret(req.headers.get("Authorization") ?? "", `Bearer ${env.TICKET_API_KEY}`))) {
    // Only wrong keys are limited, so a busy ticket sale isn't slowed down.
    const { success } = await env.PRIVATE_LIMIT.limit({ key: `codes:${req.headers.get("CF-Connecting-IP")}` });
    return success ? json({ error: "Wrong key." }, 401) : json({ error: "Too many requests." }, 429);
  }
  if (req.method !== "POST") return json({ error: "Not allowed." }, 405);

  const body = (await req.json().catch(() => null)) as { code?: unknown; order_ref?: unknown } | null;
  const code = String(body?.code ?? "").trim().toUpperCase();
  const orderRef = String(body?.order_ref ?? "").trim().slice(0, 100);
  const found = await env.DB.prepare("SELECT event, percent, redeemed_at, order_ref FROM codes WHERE code = ?")
    .bind(code)
    .first<{ event: string; percent: number; redeemed_at: string | null; order_ref: string | null }>();
  if (!found) return json({ ok: false, error: "unknown_code" }, 404);
  const offer = { event: found.event, percent: found.percent };

  if (path === "/api/codes/check") return json({ ok: !found.redeemed_at, redeemed: !!found.redeemed_at, ...offer });
  if (path !== "/api/codes/redeem") return json({ error: "Not found." }, 404);
  if (!orderRef) return json({ ok: false, error: "order_ref_missing" }, 400);
  if (await redeem(env, code, orderRef)) return json({ ok: true, ...offer });
  const used = await env.DB.prepare("SELECT order_ref FROM codes WHERE code = ?").bind(code).first<{ order_ref: string | null }>();
  return used?.order_ref === orderRef ? json({ ok: true, ...offer }) : json({ ok: false, error: "already_redeemed" }, 409);
}
