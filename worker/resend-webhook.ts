import { json, sameSecret, type Env } from "./env";

/** Resend calls this when an email is delivered, bounces or is marked as spam. */
export async function resendWebhook(req: Request, env: Env): Promise<Response> {
  if (!env.RESEND_WEBHOOK_SECRET || req.method !== "POST") return json({ error: "Not found." }, 404);
  const raw = await req.text();
  if (!(await signed(req, raw, env.RESEND_WEBHOOK_SECRET))) return json({ error: "Wrong signature." }, 401);

  const { type, data } = JSON.parse(raw) as { type: string; data: { email_id?: string; to?: string[] } };
  const id = data.email_id ?? "";
  if (type === "email.delivered")
    // Only after "sent", so a late "delivered" can't hide a complaint.
    await env.DB.prepare("UPDATE members SET email_status = 'delivered' WHERE resend_id = ? AND email_status = 'sent'").bind(id).run();
  if (type === "email.failed")
    await env.DB.prepare("UPDATE members SET email_status = 'failed' WHERE resend_id = ?").bind(id).run();
  if (["email.bounced", "email.suppressed", "email.complained"].includes(type))
    // Matched by address as well, because it can be about an older email than the last one we sent.
    await env.DB.prepare(
      "UPDATE members SET email_status = ?, subscribed = 0, email_next_try_at = NULL WHERE resend_id = ? OR email = ?",
    )
      .bind(type === "email.complained" ? "complained" : "bounced", id, (data.to?.[0] ?? "").toLowerCase())
      .run();
  return json({ ok: true });
}

/** Resend signs with Svix: HMAC-SHA256 of "id.timestamp.body". */
async function signed(req: Request, raw: string, secret: string) {
  const id = req.headers.get("svix-id");
  const time = req.headers.get("svix-timestamp");
  if (!id || !time || !(Math.abs(Date.now() / 1000 - Number(time)) < 300)) return false;
  const bytes = Uint8Array.from(atob(secret.replace(/^whsec_/, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${time}.${raw}`));
  const ours = "v1," + btoa(String.fromCharCode(...new Uint8Array(mac)));
  for (const theirs of (req.headers.get("svix-signature") ?? "").split(" ")) if (await sameSecret(ours, theirs)) return true;
  return false;
}
