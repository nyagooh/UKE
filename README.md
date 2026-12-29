# Uke website

One-page site for Uke, a women-centred social collective rooted in Kisumu. Built with Next.js.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Everyday edits

- **Social and email links:** `links` in `lib/site.ts`.
- **Events:** add them to `events` in `lib/site.ts` (there's an example to copy). The soonest leads,
  the rest are listed under it, and past ones disappear by themselves. With none, the page says
  "Coming soon". Event images go in `public/events/`.
- **Welcome email:** `lib/welcome-email.ts`. What the code is worth: `joinDiscount` in `lib/site.ts`.
- **Page text:** `app/page.tsx`. **Styles and colours:** `app/globals.css`.

## Join form

The form posts to `/api/join`, which passes the first name and email to a script in a Google Sheet
(`backend/google-sheet.js`). The script saves the member, gives them their own discount code and
emails it to them. Until it's set up, visitors are told sign-ups open soon.

Setup, once. Use the Google account the emails should come from:

1. Create a Google Sheet, for example "Uke members". Open **Extensions > Apps Script**.
2. Replace what's there with everything in `backend/google-sheet.js`, and save.
3. Choose `setup` next to **Run**, press **Run** and allow the permissions. The log shows `JOIN_SECRET=...`.
4. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and
   copy the web app URL (it ends in `/exec`).
5. Copy `.env.example` to `.env.local`, fill in `JOIN_WEBHOOK_URL` (the URL) and `JOIN_SECRET`, and
   restart the site. Set the same two on your host.

Members appear in the "Members" tab. When someone uses their code, note it under "Code used". The
script doesn't check codes itself. Google limits how many emails an account can send each day (about
100 people on a free Gmail account).

If you change the script later, use **Deploy > Manage deployments > Edit > New version**, which keeps
the same URL.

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

- **Site address:** set `NEXT_PUBLIC_SITE_URL` (e.g. `https://uke.co.ke`, no trailing slash) in
  your hosting settings **before building**. It's baked into the canonical link, sitemap,
  robots.txt, structured data and share cards. Until it's set, a site on Vercel uses its Vercel
  address, and anywhere else they point at `localhost:3000`.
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
