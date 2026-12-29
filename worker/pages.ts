import { siteUrl } from "../lib/site";
import { json, now, type Env } from "./env";

const css = `*{box-sizing:border-box}body{margin:0;background:#f5f0e6;color:#391525;font:16px/1.6 system-ui,sans-serif}
a{color:inherit}h1{font:normal 2.6rem/1.1 Georgia,serif;margin:0 0 1rem}
button,.btn{font:inherit;cursor:pointer;border:1px solid #391525;background:#391525;color:#f7df8b;padding:.7em 1.5em;border-radius:99px;text-decoration:none;display:inline-block}`;

/** The plain pages the website doesn't have a design for: unsubscribe and the members list. */
export const page = (title: string, body: string, extraCss = "", status = 200) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><link rel="icon" href="/icon.svg"><style>${css}${extraCss}</style></head><body>${body}</body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "same-origin",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    },
  );

const centred = "main{min-height:100vh;display:grid;place-content:center;justify-items:center;text-align:center;padding:2rem}main p{max-width:34ch;margin:0 0 1.5rem}main img{width:110px;margin-bottom:2rem}";

/** Opening the link shows a button, because some email apps open links by themselves to check them. */
export async function unsubscribe(req: Request, env: Env): Promise<Response> {
  const token = new URL(req.url).searchParams.get("t") ?? "";
  const member = await env.DB.prepare("SELECT id FROM members WHERE unsubscribe_token = ?").bind(token).first<{ id: string }>();
  const show = (h: string, p: string, more = "", status = 200) =>
    page(`${h} | Uke`, `<main><a href="${siteUrl}"><img src="/uke-logo.svg" alt="Uke"></a><h1>${h}</h1><p>${p}</p>${more}</main>`, centred, status);

  if (!member)
    return show("This link doesn't work", "Reply to any of our emails with &ldquo;unsubscribe&rdquo; and we'll take you off the list.", "", 404);
  if (req.method === "GET")
    return show("Leaving already?", "We'll stop sending you updates about our gatherings.", '<form method="post"><button>Unsubscribe</button></form>');
  if (req.method !== "POST") return json({ error: "Not allowed." }, 405);
  await env.DB.prepare("UPDATE members SET subscribed = 0, unsubscribed_at = ? WHERE id = ? AND subscribed = 1").bind(now(), member.id).run();
  return show("You're unsubscribed", "We won't send you any more updates. Your discount code is still yours, and you can join again any time.", `<a class="btn" href="${siteUrl}">Back to Uke</a>`);
}
