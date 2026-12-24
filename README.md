# Uke website

One-page site for Uke, a women-centred social collective rooted in Kisumu. Built with Next.js.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Everyday edits

- **Social, shop and email links, and the next event:** `lib/site.ts`. Empty links are hidden.
- **Event image:** put it in `public/events/` and set `nextEvent.image` (e.g. `/events/picnic.jpg`).
- **Page text:** `app/page.tsx`. **Styles and colours:** `app/globals.css`.

## Join form

The form posts to `/api/join`, which checks the first name and email and forwards them to
`JOIN_WEBHOOK_URL`. Copy `.env.example` to `.env.local` (or set the variable on your host) and
point it at wherever sign-ups should be stored. Until then, visitors are told sign-ups open soon.

## Brand assets

`public/uke-logo.svg` (wordmark) and `public/uke-swirl.svg` (ribbon motif) are traced vectors
of the brand artwork; in code they are `components/Logo.tsx` and `components/Swirl.tsx`.

## Photography

Photos in `public/images` are placeholders from Unsplash and Pexels (both free to use, no
attribution required) until Uke has its own shoots. They're
listed with alt text and credits in `lib/photos.ts`. To swap one, add the file under a new name
(Next caches images by URL) and update `src` and the credit there. Credits sit behind
"Photo credits" in the footer.

Lace ornaments live in `public/lace-trim.svg` (calendar trim) and `public/lace-arch.svg` (values-card edge). They are used as CSS
masks, so their colour comes from `background` in `app/globals.css`.

## SEO

- **Site address:** set `NEXT_PUBLIC_SITE_URL` (e.g. `https://uke.co.ke`, no trailing slash) in
  your hosting settings **before building**. It's baked into the canonical link, sitemap,
  robots.txt, structured data and share cards. Until it's set, they point at `localhost:3000`.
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
