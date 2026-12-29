import { siteUrl } from "../lib/site";
import { admin } from "./admin";
import { codesApi } from "./codes";
import { json, type Env } from "./env";
import { join } from "./join";
import { unsubscribe } from "./pages";
import { resendWebhook } from "./resend-webhook";
import { retryWelcomes } from "./welcome";

const main = new URL(siteUrl);

async function route(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  // weareuke.com goes to www.weareuke.com, as it always has, so Google sees one site.
  // Plain http moves to https, so the members password and sign-ups are never sent unprotected.
  const wrongHost = `www.${url.hostname}` === main.hostname;
  const unprotected = url.hostname === main.hostname && url.protocol === "http:";
  if ((wrongHost || unprotected) && (req.method === "GET" || req.method === "HEAD"))
    return Response.redirect(main.origin + url.pathname + url.search, 308);

  const path = url.pathname;
  if (path === "/api/join") return join(req, env);
  if (path === "/unsubscribe") return unsubscribe(req, env);
  if (path === "/admin" || path.startsWith("/admin/")) return admin(req, env, url);
  if (path === "/api/resend-webhook") return resendWebhook(req, env);
  if (path.startsWith("/api/codes/")) return codesApi(req, env, path);
  if (path.startsWith("/api/")) return json({ error: "Not found." }, 404);
  return env.ASSETS.fetch(req);
}

export default {
  async fetch(req, env) {
    try {
      return await route(req, env);
    } catch (err) {
      console.error("Request failed:", err);
      return json({ error: "Something went wrong. Please try again." }, 500);
    }
  },
  async scheduled(_event, env) {
    await retryWelcomes(env);
  },
} satisfies ExportedHandler<Env>;
