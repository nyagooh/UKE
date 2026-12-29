# Uke website

One-page site for Uke, a women-centred social collective rooted in Kisumu. Built with Next.js.

## Run it

```bash
npm install
npm run dev        # design work: http://localhost:3000. The form says sign-ups open soon.
npm run preview    # the finished site with a working form and a test database (needs Node 22)
npm run lint       # checks the code
```

For `npm run preview`, copy `.dev.vars.example` to `.dev.vars` first. The form opens once `RESEND_API_KEY` there has a
value and `discountPercent` in `lib/site.ts` is above 0. With a made-up key everything works except sending; a real
key sends real emails.

## How it fits together

- **The page** (`app`, `components`) is built into plain files that Cloudflare serves for free.
- **The form, emails, codes and members page** are one small Cloudflare Worker (`worker`).
- **Members and codes** are in a Cloudflare D1 database, `uke-members` (`migrations`).
- **Resend** sends the welcome email from `hello@weareuke.com`. **Zoho** is the inbox that gets the replies.

## Everyday jobs

Edit, then push to `main` on GitHub: Cloudflare builds and publishes it in a few minutes.

- **See members, search, download a spreadsheet, send an email again, mark a code as used:**
  `https://www.weareuke.com/admin`. Any username, and the `ADMIN_PASSWORD` you set.
- **Discount:** `discountPercent` in `lib/site.ts`. While it's 0, sign-ups are closed. A code keeps the amount
  it was made with. After the first event, change `codeEvent` as well.
- **Welcome email:** `lib/welcome-email.ts`. Its pictures come from `scripts/email-images.mjs`.
- **Is email arriving?** The members page shows Sent, Delivered, Bounced or Not sent. More detail is in
  Resend under **Emails**. Unsent ones are tried again for about two days.
- **Social and email links:** `links` in `lib/site.ts`.
- **Events:** add them to `events` in `lib/site.ts` (there's an example to copy). The soonest leads,
  the rest are listed under it, and past ones disappear by themselves. With none, the page says
  "Coming soon". Event images go in `public/events/`.
- **Page text:** `app/page.tsx`. **Styles and colours:** `app/globals.css`.
- **Undo a bad change:** Cloudflare > Workers & Pages > uke > Deployments > pick an older one > Rollback.

Free limits: 100 emails a day and 3,000 a month (Resend), 100,000 page and form requests a day (Cloudflare).
Before writing to all members, use only those with "Gets updates: yes" in the spreadsheet.

## First-time setup

Use Uke's own Cloudflare account on the Free plan.

1. `npx wrangler login`, then `npx wrangler d1 create uke-members`. Put the `database_id` in
   `wrangler.jsonc`, then commit and push it: GitHub builds use the pushed file.
2. `npm run build && npm run release`. The site is now on a `workers.dev` test address.
3. In Resend, add `weareuke.com` and its DNS records. They sit beside Zoho's and don't replace them. Create an API
   key with sending access only, and a webhook to `https://www.weareuke.com/api/resend-webhook` for delivered,
   bounced, complained, suppressed and failed (it starts working after go-live).
4. Secrets, each with `npx wrangler secret put NAME`: `RESEND_API_KEY`, `ADMIN_PASSWORD`
   (long: 20 characters or more), `RESEND_WEBHOOK_SECRET` and, when there's a ticketing platform, `TICKET_API_KEY`.
5. Cloudflare > Workers & Pages > uke > Settings > Builds: connect the GitHub repository. Branch `main`, build
   command `npm run build`, deploy command `npx wrangler deploy`. Turn off builds for other branches.
   When a file is added to `migrations`, run `npx wrangler d1 migrations apply uke-members --remote` by hand
   before pushing.

### Go live

1. Add `weareuke.com` to Cloudflare (Free). Before changing nameservers, check that every record in Namecheap was
   copied: Vercel's A and `www` CNAME, Zoho's three MX, the `v=spf1` and `zoho-verification` TXT, 
   `zmail._domainkey`, and the records Resend gave you. Keep the website records on "DNS only".
2. In Namecheap, set the nameservers to the two Cloudflare gives you. Vercel still serves the site.
3. When the domain and its certificate are active, check `routes` in `wrangler.jsonc`, publish,
   then turn the A
   and `www` records to "Proxied". Visitors now get the Cloudflare version.
4. **To go back to Vercel**, turn those two records to "DNS only" again. That's for emergencies only: sign-ups, the
   members page and unsubscribe links don't work there.
5. In Cloudflare, under SSL/TLS > Edge Certificates, turn on **Always Use HTTPS**.
6. Turn off **Email Address Obfuscation** in Cloudflare's settings for the domain. It rewrites the address in the footer.

## For a ticketing platform

`POST https://www.weareuke.com/api/codes/check` with `{"code":"UKE-..."}` says whether a code is good and its
percentage. Compare its `event` with the event being sold, because codes for older events still show. `POST /api/codes/redeem` with `{"code":"UKE-...","order_ref":"their order number"}` uses it up. It works
once per code; repeating the same order number is safe. Both need the header `Authorization: Bearer <TICKET_API_KEY>`.

## Brand assets

`public/uke-logo.svg` (wordmark) and `public/uke-swirl.svg` (ribbon motif) are traced vectors
of the brand artwork; in code they are `components/Logo.tsx` and `components/Swirl.tsx`.

## Photography

Photos in `public/images/uke` are from Uke's own shoot in Kisumu, listed with alt text in
`lib/photos.ts`. To swap one, add the file under a new name (Next caches images by URL) and update
`src` there. Fill in `credit` in that file to show the photographer behind "Photo credits" in the
footer. The cover's position in `app/globals.css` is set to suit its photo.

Lace ornaments live in `public/lace-trim.svg` (calendar trim) and `public/lace-arch.svg` (values-card edge). They are used as CSS
masks, so their colour comes from `background` in `app/globals.css`.

## SEO

- **Site address:** `siteUrl` in `lib/site.ts`. It's used in the canonical link, sitemap, robots.txt,
  structured data, share cards and emails. The `weareuke.com` home page redirects to
  `www.weareuke.com`.
- **Title and description:** edit `seo` in `lib/site.ts`.
- **Share image:** `app/opengraph-image.jpg` (1200×630) with alt text in
  `app/opengraph-image.alt.txt`. Replace both to change how links look on WhatsApp, Instagram,
  X and Facebook.
- **Generated for you:** `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, and
  Organization + WebSite structured data (JSON-LD) in `app/page.tsx`. Social links you add in
  `lib/site.ts` are included automatically as `sameAs`.
- After launch, add the site to Google Search Console and submit `/sitemap.xml`. Create a
  Google Business Profile for Uke in Kisumu too: it matters more than anything on the page
  for local searches like "women's events Kisumu".
