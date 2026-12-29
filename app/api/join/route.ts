import { NextResponse } from "next/server";
import { welcomeEmail } from "@/lib/welcome-email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// The name is printed in an email, so links are refused: nobody can use the form to send adverts.
const NOT_A_NAME = /[<>/\\@:]|www\.|\.[a-z]{2,}/i;

export const maxDuration = 30;

/**
 * Receives { first_name, email } from the join form, checks it, and passes it to the Google Sheet
 * script (backend/google-sheet.js), which saves the member and sends the welcome email with their
 * discount code. The script's address and secret stay on the server.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown> | null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  // Honeypot filled in: pretend it worked so bots move on.
  if (body.website) return NextResponse.json({ ok: true });

  const first_name = String(body.first_name ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 120);

  if (!first_name) return NextResponse.json({ error: "Tell us your first name." }, { status: 400 });
  if (NOT_A_NAME.test(first_name)) return NextResponse.json({ error: "Just your first name, please." }, { status: 400 });
  if (!EMAIL_RE.test(email))
    return NextResponse.json({ error: "That email doesn't look quite right." }, { status: 400 });

  const url = process.env.JOIN_WEBHOOK_URL;
  const secret = process.env.JOIN_SECRET;
  if (!url || !secret) {
    return NextResponse.json({ error: "Sign-ups are not open yet." }, { status: 503 });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, first_name, email, ...welcomeEmail(first_name) }),
      signal: AbortSignal.timeout(25_000),
    });
    // Google answers 200 even when a script fails, so only its own { ok: true } counts.
    const result = await res.json();
    if (!result.ok) throw new Error(`Sheet script: ${result.error}`);
    return NextResponse.json({ ok: true, emailed: result.emailed });
  } catch (err) {
    console.error("Join failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  }
}
