import { codeEvent, discountPercent } from "../lib/site";
import { inMinutes, json, now, type Env, type Member } from "./env";
import { MEMBER_SQL, sendWelcome } from "./welcome";

const EMAIL_RE = /^[^\s@<>"(),:;\\[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
// The name is printed in an email, so links are refused: nobody can use the form to send adverts.
const NOT_A_NAME = /[<>/\\@:]|www\.|\.[a-z]{2,}/i;
const DAY = 24 * 60 * 60 * 1000;

/** For example UKE-7KQ4XM2P. Leaves out 0, O, 1, I and L, which are easy to misread. */
export function newCode() {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  while (code.length < 8)
    for (const n of crypto.getRandomValues(new Uint8Array(16)))
      if (n < 248 && code.length < 8) code += letters[n % 31]; // 248 = 31 × 8, so every letter is equally likely
  return `UKE-${code}`;
}

/** The join form. Someone who has already joined gets the same answer as a new member, so the page
 *  doesn't tell strangers who is in the community. */
export async function join(req: Request, env: Env): Promise<Response> {
  if (req.method !== "POST") return json({ error: "Not allowed." }, 405);
  const origin = req.headers.get("Origin");
  if (origin && origin !== new URL(req.url).origin) return json({ error: "Not allowed." }, 403);
  if (!discountPercent || !env.RESEND_API_KEY) return json({ error: "Sign-ups are not open yet." }, 503);

  const { success } = await env.JOIN_LIMIT.limit({ key: req.headers.get("CF-Connecting-IP") ?? "unknown" });
  if (!success) return json({ error: "That's a lot of tries. Please wait a minute and try again." }, 429);

  const raw = await req.text();
  let body: Record<string, unknown> | null = null;
  try {
    if (raw.length < 4000) body = JSON.parse(raw);
  } catch {}
  if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);

  // Honeypot filled in: pretend it worked so bots move on.
  if (body.website) return json({ ok: true, emailed: true });

  const firstName = String(body.first_name ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!firstName) return json({ error: "Tell us your first name." }, 400);
  if (NOT_A_NAME.test(firstName)) return json({ error: "Just your first name, please." }, 400);
  if (email.length > 120 || !EMAIL_RE.test(email)) return json({ error: "That email doesn't look quite right." }, 400);
  if (body.consent !== true) return json({ error: "Tick the box so we can send you updates." }, 400);

  // Both rows are saved together or not at all. For an email we already have, neither line adds anything.
  const id = crypto.randomUUID();
  const at = now();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO members (id, first_name, email, joined_at, consent_at, unsubscribe_token, email_next_try_at)
       VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING`,
    ).bind(id, firstName, email, at, at, crypto.randomUUID(), inMinutes(5)),
    env.DB.prepare(
      `INSERT INTO codes (code, member_id, event, percent, created_at)
       SELECT ?, id, ?, ?, ? FROM members WHERE id = ?`,
    ).bind(newCode(), codeEvent, discountPercent, at, id),
  ]);

  const member = (await env.DB.prepare(`${MEMBER_SQL} WHERE members.email = ?`).bind(email).first<Member>())!;
  if (member.id !== id) {
    // Never write again to an address that bounced or marked us as spam, or send out a used code.
    if (["bounced", "complained"].includes(member.email_status) || member.redeemed_at) return json({ ok: true, emailed: true });
    // They ticked the box again, so someone who had unsubscribed is back on the list.
    await env.DB.prepare("UPDATE members SET subscribed = 1, unsubscribed_at = NULL, consent_at = ? WHERE id = ?")
      .bind(at, member.id)
      .run();
    // Same code again, at most once a day, so the form can't be used to flood someone's inbox.
    if (member.email_sent_at && Date.now() - Date.parse(member.email_sent_at) < DAY) return json({ ok: true, emailed: true });
    // Already being sent, or waiting for the retry job.
    if (member.email_next_try_at && member.email_next_try_at > at) return json({ ok: true, emailed: false });
  }
  return json({ ok: true, emailed: (await sendWelcome(env, member)) === "sent" });
}
