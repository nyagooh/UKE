export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  JOIN_LIMIT: RateLimit;
  PRIVATE_LIMIT: RateLimit;
  /** Secrets, set with `npx wrangler secret put NAME`. Each feature stays off until its secret exists. */
  RESEND_API_KEY?: string;
  RESEND_WEBHOOK_SECRET?: string;
  ADMIN_PASSWORD?: string;
  TICKET_API_KEY?: string;
}

export type Member = {
  id: string;
  first_name: string;
  email: string;
  joined_at: string;
  subscribed: number;
  unsubscribe_token: string;
  email_status: string;
  email_attempts: number;
  email_sent_at: string | null;
  email_next_try_at: string | null;
  email_error: string | null;
  /** Only members who joined before 30 December 2026 have a discount code. */
  code: string | null;
  percent: number | null;
  event: string | null;
  redeemed_at: string | null;
  order_ref: string | null;
};

export const now = () => new Date().toISOString();
export const inMinutes = (n: number) => new Date(Date.now() + n * 60_000).toISOString();

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const escapeHtml = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Compares secrets without giving away, through timing, how much of a guess was right. */
export async function sameSecret(a: string, b: string) {
  const hash = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([hash(a), hash(b)]);
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}
