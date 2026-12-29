import { siteUrl } from "../lib/site";
import { welcomeEmail } from "../lib/welcome-email";
import { inMinutes, now, type Env, type Member } from "./env";

const FROM = "Uke <hello@weareuke.com>";
const REPLY_TO = "hello@weareuke.com";
/** With the growing gaps between tries, this is about two days. */
const MAX_ATTEMPTS = 18;

/** A member with their newest code. Add a WHERE clause on `members`. */
export const MEMBER_SQL = `SELECT members.*, codes.code, codes.percent, codes.event, codes.redeemed_at, codes.order_ref
  FROM members JOIN codes ON codes.rowid = (SELECT MAX(rowid) FROM codes WHERE member_id = members.id)`;

/** Sends the welcome email and records how it went. "quota" means Resend's daily or monthly limit is used up. */
export async function sendWelcome(env: Env, member: Member): Promise<"sent" | "failed" | "quota"> {
  // Claimed first, so the retry job and a second click can't both send it.
  const attempts = member.email_attempts + 1;
  const wait = Math.min(5 * 2 ** (attempts - 1), 240);
  const claim = await env.DB.prepare(
    "UPDATE members SET email_attempts = ?, email_next_try_at = ? WHERE id = ? AND email_attempts = ?",
  )
    .bind(attempts, inMinutes(wait), member.id, member.email_attempts)
    .run();
  if (!claim.meta.changes) return "failed";

  const unsubscribe = `${siteUrl}/unsubscribe?t=${member.unsubscribe_token}`;
  // Resend ignores a second request with the same key, so a retry can't deliver a second copy. The key
  // changes only once a send is known to have worked.
  const sendId = member.email_sent_at ?? "first";
  let error: string;
  let quota = false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `welcome/${member.id}/${sendId}`,
      },
      body: JSON.stringify({
        from: FROM,
        to: [member.email],
        reply_to: REPLY_TO,
        ...welcomeEmail({ firstName: member.first_name, code: member.code, percent: member.percent, unsubscribe }),
        headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; name?: string; message?: string };
    if (res.ok && body.id) {
      await env.DB.prepare(
        "UPDATE members SET email_status = 'sent', email_sent_at = ?, email_next_try_at = NULL, email_error = NULL, resend_id = ? WHERE id = ?",
      )
        .bind(now(), body.id, member.id)
        .run();
      return "sent";
    }
    quota = res.status === 429 && /quota/.test(body.name ?? "");
    error = `${res.status} ${body.name ?? ""} ${body.message ?? ""}`.trim().slice(0, 300);
  } catch (err) {
    error = err instanceof Error ? err.name : "Unknown error";
  }
  console.error("Welcome email not sent:", member.id, error.split(" ").slice(0, 2).join(" "));
  // A used-up quota always comes back, so those are never given up on.
  const next = quota ? inMinutes(180) : attempts < MAX_ATTEMPTS ? inMinutes(wait) : null;
  await env.DB.prepare("UPDATE members SET email_status = 'failed', email_error = ?, email_next_try_at = ? WHERE id = ?")
    .bind(error, next, member.id)
    .run();
  return quota ? "quota" : "failed";
}

/** The retry job. A few at a time keeps it inside the free plan's limits. */
export async function retryWelcomes(env: Env) {
  if (!env.RESEND_API_KEY) return;
  const { results } = await env.DB.prepare(
    `${MEMBER_SQL} WHERE members.email_next_try_at <= ? AND members.subscribed = 1 ORDER BY members.email_next_try_at LIMIT 8`,
  )
    .bind(now())
    .all<Member>();
  for (const member of results) if ((await sendWelcome(env, member)) === "quota") break;
}
