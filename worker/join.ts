import { inMinutes, json, now, type Env, type Member } from "./env";
import { MEMBER_SQL, sendWelcome } from "./welcome";

const EMAIL_RE = /^[^\s@<>"(),:;\\[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
// The name is printed in an email, so links are refused: nobody can use the form to send adverts.
const NOT_A_NAME = /[<>/\\@:]|www\.|\.[a-z]{2,}/i;
// Common slips when typing an address. The email would bounce, or go to a stranger.
const SLIPS: [RegExp, string][] = [
  [/\.(con|cmo|ocm|vom|xom|comm|coom)$/, ".com"],
  [/@(gmial|gmai|gamil|gmal|gnail|gmaill|gemail)\./, "@gmail."],
  [/@(outlok|outlock|outloo|oulook|outllook)\./, "@outlook."],
  [/@(hotmial|hotmai|hotmal|hotmil)\./, "@hotmail."],
  [/@(yaho|yahooo|yhoo|yahho)\./, "@yahoo."],
  [/@(gmail|outlook|hotmail)\.(co|cm|om)$/, "@$1.com"],
];
const DAY = 24 * 60 * 60 * 1000;

/** The join form. Someone who has already joined gets the same answer as a new member, so the page
 *  doesn't tell strangers who is in the community. */
export async function join(req: Request, env: Env): Promise<Response> {
  if (req.method !== "POST") return json({ error: "Not allowed." }, 405);
  const origin = req.headers.get("Origin");
  if (origin && origin !== new URL(req.url).origin) return json({ error: "Not allowed." }, 403);
  if (!env.RESEND_API_KEY) return json({ error: "Sign-ups are not open yet." }, 503);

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
  const meant = SLIPS.reduce((address, [slip, right]) => address.replace(slip, right), email);
  if (meant !== email) return json({ error: `Did you mean ${meant}? Please check your email.` }, 400);
  if (body.consent !== true) return json({ error: "Tick the box so we can send you updates." }, 400);

  const id = crypto.randomUUID();
  const at = now();
  await env.DB.prepare(
    `INSERT INTO members (id, first_name, email, joined_at, consent_at, unsubscribe_token, email_next_try_at)
     VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING`,
  )
    .bind(id, firstName, email, at, at, crypto.randomUUID(), inMinutes(5))
    .run();

  const member = (await env.DB.prepare(`${MEMBER_SQL} WHERE members.email = ?`).bind(email).first<Member>())!;
  if (member.id !== id) {
    // Never write again to an address that bounced or marked us as spam.
    if (["bounced", "complained"].includes(member.email_status)) return json({ ok: true, emailed: true });
    // They ticked the box again, so someone who had unsubscribed is back on the list.
    await env.DB.prepare("UPDATE members SET subscribed = 1, unsubscribed_at = NULL, consent_at = ? WHERE id = ?")
      .bind(at, member.id)
      .run();
    // Same email again, at most once a day, so the form can't be used to flood someone's inbox.
    if (member.email_sent_at && Date.now() - Date.parse(member.email_sent_at) < DAY) return json({ ok: true, emailed: true });
    // Already being sent, or waiting for the retry job.
    if (member.email_next_try_at && member.email_next_try_at > at) return json({ ok: true, emailed: false });
  }
  return json({ ok: true, emailed: (await sendWelcome(env, member)) === "sent" });
}
