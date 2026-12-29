"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Status = { msg: string; error?: boolean } | null;

export function JoinForm() {
  const [status, setStatus] = useState<Status>(null);
  const [sending, setSending] = useState(false);
  const [joined, setJoined] = useState<{ name: string; emailed: boolean } | null>(null);
  const done = useRef<HTMLDivElement>(null);
  const [invalid, setInvalid] = useState<"name" | "email" | null>(null);

  // The form is replaced by the thank-you, so move focus there for keyboard and screen reader users.
  useEffect(() => {
    if (joined) done.current?.focus();
  }, [joined]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const first_name = String(data.get("first_name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const emailInput = form.elements.namedItem("email") as HTMLInputElement;

    setInvalid(null);
    if (!first_name) {
      setInvalid("name");
      return setStatus({ msg: "Tell us your first name.", error: true });
    }
    if (!email || !emailInput.validity.valid) {
      setInvalid("email");
      return setStatus({ msg: "That email doesn't look quite right.", error: true });
    }
    if (!data.get("consent")) {
      return setStatus({ msg: "Tick the box so we can send you updates.", error: true });
    }

    setSending(true);
    setStatus({ msg: "Sending…" });
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first_name, email, consent: true, website: data.get("website") }),
      });
      const body = await res.json().catch(() => ({}));
      if ([404, 405, 503].includes(res.status)) {
        setStatus({ msg: "Sign-ups open very soon. Follow us in the meantime." });
      } else if (!res.ok) {
        setStatus({ msg: body.error || "Something went wrong. Please try again.", error: true });
      } else {
        setJoined({ name: first_name, emailed: body.emailed !== false });
      }
    } catch {
      setStatus({ msg: "Something went wrong. Please try again in a moment.", error: true });
    } finally {
      setSending(false);
    }
  }

  if (joined) {
    return (
      <div className="join__done" ref={done} tabIndex={-1} role="status">
        <p className="join__welcome">You&apos;re in, {joined.name}.</p>
        <p>Thank you for joining the Uke community.</p>
        <p>
          {joined.emailed
            ? "Look out for our email with your own discount code for our first gathering. If you can't see it, check your spam folder."
            : "Your place is saved. Your welcome email and discount code are taking a little longer, so look out for them soon."}
        </p>
        <p className="join__again">Joined before? The code in your first email is still yours.</p>
      </div>
    );
  }

  return (
    <form className="join__form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="first-name">First name</label>
        <input
          id="first-name"
          name="first_name"
          type="text"
          autoComplete="given-name"
          required
          maxLength={60}
          aria-invalid={invalid === "name" || undefined}
        />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={120}
          aria-invalid={invalid === "email" || undefined}
        />
      </div>
      {/* Honeypot: hidden from people, catches bots */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>I&apos;d like to receive updates from Uke. I can unsubscribe at any time.</span>
      </label>
      <button type="submit" className="btn btn--butter btn--wide" disabled={sending}>
        Join Uke
      </button>
      <p className={`join__status${status?.error ? " is-error" : ""}`} role="status" aria-live="polite">
        {status?.msg}
      </p>
    </form>
  );
}
