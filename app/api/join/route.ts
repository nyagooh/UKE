import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Receives { first_name, email } from the join form, validates it, and
 * forwards it to JOIN_WEBHOOK_URL (set in .env.local / your host's settings).
 * The webhook URL stays on the server, so visitors never see it.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot filled in: pretend it worked so bots move on.
  if (body.website) return NextResponse.json({ ok: true });

  const first_name = String(body.first_name ?? "").trim().slice(0, 60);
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 120);

  if (!first_name) return NextResponse.json({ error: "Tell us your first name." }, { status: 400 });
  if (!EMAIL_RE.test(email))
    return NextResponse.json({ error: "That email doesn't look quite right." }, { status: 400 });

  const webhook = process.env.JOIN_WEBHOOK_URL;
  if (!webhook) {
    return NextResponse.json({ error: "Sign-ups are not open yet." }, { status: 503 });
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ first_name, email, joined_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
  } catch (err) {
    console.error("Join webhook failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
