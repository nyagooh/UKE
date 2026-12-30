import { redeem } from "./codes";
import { escapeHtml as h, json, sameSecret, type Env, type Member } from "./env";
import { page } from "./pages";
import { MEMBER_SQL, sendWelcome } from "./welcome";

const PAGE = 100;
const css = `body{padding:clamp(1rem,4vw,3rem)}.stats{display:flex;flex-wrap:wrap;gap:1rem 2.5rem;margin:0 0 2rem;padding:0;list-style:none}
.stats b{display:block;font:normal 2rem/1.1 Georgia,serif}form{display:inline}input{font:inherit;padding:.6em .9em;border:1px solid #39152566;border-radius:99px;background:#fff;width:20rem;max-width:100%}
.bar,.bar form{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem}.bar{margin-bottom:1.5rem}.wrap{overflow-x:auto;background:#fff;border:1px solid #39152522}table{border-collapse:collapse;width:100%;font-size:.9rem}
th,td{text-align:left;padding:.7rem .9rem;border-bottom:1px solid #39152522;white-space:nowrap}td button{margin-left:.4rem;padding:.25em .9em;font-size:.85rem;background:none;color:#391525}code{font-size:.95rem}.bad{color:#b4472f}small{display:block;max-width:26rem;white-space:normal}`;

// Made once and shared: making one per row is slow enough to hit the free plan's limit.
const kenyanTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", dateStyle: "medium", timeStyle: "short" });
const day = (iso: string | null) => (iso ? kenyanTime.format(new Date(iso)) : "");
const emailWords: Record<string, string> = {
  waiting: "Waiting to send",
  sent: "Sent",
  delivered: "Delivered",
  bounced: "Bounced: wrong address?",
  complained: "Marked as spam",
  failed: "Not sent",
};

/** The private members page, behind ADMIN_PASSWORD. Any username works. */
export async function admin(req: Request, env: Env, url: URL): Promise<Response> {
  if (!env.ADMIN_PASSWORD) return json({ error: "Not found." }, 404);
  const { success } = await env.PRIVATE_LIMIT.limit({ key: `admin:${req.headers.get("CF-Connecting-IP")}` });
  if (!success) return new Response("Too many tries. Wait a minute.", { status: 429 });
  if (!(await loggedIn(req, env.ADMIN_PASSWORD)))
    return new Response("Password needed.", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Uke members", charset="UTF-8"' } });

  if (req.method === "POST") {
    // Browsers resend the password by themselves, so make sure the click came from this page.
    if (req.headers.get("Origin") !== url.origin) return json({ error: "Not allowed." }, 403);
    return act(await req.formData(), env, url);
  }
  if (url.pathname === "/admin/members.csv") return csv(env);
  if (url.pathname !== "/admin") return json({ error: "Not found." }, 404);
  return list(env, url);
}

async function loggedIn(req: Request, password: string) {
  try {
    const [type, value] = (req.headers.get("Authorization") ?? "").split(" ");
    if (type !== "Basic") return false;
    const text = new TextDecoder().decode(Uint8Array.from(atob(value), (c) => c.charCodeAt(0)));
    return await sameSecret(text.slice(text.indexOf(":") + 1), password);
  } catch {
    return false;
  }
}

async function act(form: FormData, env: Env, url: URL) {
  const action = form.get("action");
  const code = String(form.get("code") ?? "");
  if (action === "redeem") await redeem(env, code, "Marked by hand");
  if (action === "unredeem") await env.DB.prepare("UPDATE codes SET redeemed_at = NULL, order_ref = NULL WHERE code = ?").bind(code).run();
  if (action === "resend" && env.RESEND_API_KEY) {
    const member = await env.DB.prepare(`${MEMBER_SQL} WHERE members.id = ? AND members.subscribed = 1`)
      .bind(String(form.get("id") ?? ""))
      .first<Member>();
    if (member) await sendWelcome(env, member);
  }
  return Response.redirect(url.toString(), 303);
}

async function list(env: Env, url: URL) {
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const from = Math.max(0, Math.floor(Number(url.searchParams.get("from")) || 0));
  const [totals, found] = await env.DB.batch([
    env.DB.prepare(`SELECT COUNT(*) members, SUM(subscribed) subscribed,
      (SELECT COUNT(*) FROM codes WHERE redeemed_at IS NOT NULL) used, (SELECT COUNT(*) FROM codes WHERE redeemed_at IS NULL) unused,
      SUM(email_status IN ('failed', 'bounced')) problems FROM members`),
    env.DB.prepare(
      `${MEMBER_SQL} WHERE instr(lower(members.first_name || ' ' || members.email || ' ' || ifnull(codes.code, '')), lower(?)) OR ? = ''
       ORDER BY members.joined_at DESC LIMIT ? OFFSET ?`,
    ).bind(q, q, PAGE + 1, from),
  ]);
  const t = totals.results[0] as Record<string, number | null>;
  const rows = found.results as Member[];
  const button = (action: string, label: string, m: Member) =>
    `<form method="post"><input type="hidden" name="action" value="${action}"><input type="hidden" name="code" value="${h(m.code)}"><input type="hidden" name="id" value="${h(m.id)}"><button>${label}</button></form>`;
  const go = (n: number, label: string) => `<a href="/admin?${h(new URLSearchParams({ q, from: String(n) }))}">${label}</a>`;

  return page(
    "Uke members",
    `<h1>Members</h1>
<ul class="stats">${[
      [t.members, "members"],
      [t.subscribed, "getting updates"],
      [t.unused, "codes not used"],
      [t.used, "codes used"],
      [t.problems, "emails with a problem"],
    ]
      .map(([n, label]) => `<li><b>${n ?? 0}</b>${label}</li>`)
      .join("")}</ul>
<div class="bar"><form><input name="q" value="${h(q)}" placeholder="Name, email or code" aria-label="Search"> <button>Search</button></form>
<a class="btn" href="/admin/members.csv">Download as a spreadsheet</a></div>
<div class="wrap"><table><tr><th>Joined</th><th>First name</th><th>Email</th><th>Updates</th><th>Welcome email</th><th>Code</th><th>Discount</th><th>Code used</th></tr>
${rows
  .slice(0, PAGE)
  .map(
    (m) => `<tr><td>${day(m.joined_at)}</td><td>${h(m.first_name)}</td><td>${h(m.email)}</td><td>${m.subscribed ? "Yes" : "No"}</td>
<td${["failed", "bounced", "complained"].includes(m.email_status) ? ' class="bad"' : ""}>${emailWords[m.email_status] ?? h(m.email_status)} ${m.subscribed ? button("resend", "Send again", m) : ""}${m.email_error ? `<small>${h(m.email_error)}</small>` : ""}</td>
<td><code>${h(m.code)}</code></td><td>${m.code ? `${m.percent}%` : ""}</td>
<td>${!m.code ? "" : m.redeemed_at ? `${h(m.order_ref)} ${button("unredeem", "Undo", m)}<small>${day(m.redeemed_at)}</small>` : button("redeem", "Mark as used", m)}</td></tr>`,
  )
  .join("")}</table></div>
<p>${rows.length ? "" : "Nobody here yet. "}${from ? go(Math.max(0, from - PAGE), "← Newer") : ""} ${rows.length > PAGE ? go(from + PAGE, "Older →") : ""}</p>`,
    css,
  );
}

async function csv(env: Env) {
  const { results } = await env.DB.prepare(`${MEMBER_SQL} ORDER BY members.joined_at`).all<Member>();
  // A leading = + - @ would run as a formula in Excel, so those get an apostrophe.
  const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const rows = results.map((m) =>
    [m.joined_at, m.first_name, m.email, m.subscribed ? "yes" : "no", m.email_status, m.code, m.percent, m.event, m.redeemed_at, m.order_ref].map(cell).join(","),
  );
  const head = "Joined,First name,Email,Gets updates,Welcome email,Code,Discount %,Event,Code used,Order";
  return new Response("\ufeff" + [head, ...rows].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="uke-members.csv"', "Cache-Control": "no-store" },
  });
}
