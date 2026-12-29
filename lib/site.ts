/* =========================================================
   UKE site settings: edit this file to update links and the
   next event. Empty links are hidden on the site.
   ========================================================= */

/** The live address of the site, used for canonical links, the sitemap and share cards.
 *  Set NEXT_PUBLIC_SITE_URL in your hosting settings (e.g. https://uke.co.ke). Until then, a site
 *  on Vercel uses its own production address. */
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")
).replace(/\/$/, "");

/** Search and share copy. Keep the description under ~160 characters. */
export const seo = {
  title: "Uke | A women's social collective in Kisumu, Kenya",
  shortTitle: "Uke",
  description:
    "Uke is a women-centred social collective in Kisumu, Kenya. Picnics, book circles, creative workshops, outings and retreats for women to connect and simply be.",
  tagline: "A space for women to connect, explore and simply be.",
};

export const links = {
  instagram: "https://www.instagram.com/uke.kenya",
  tiktok: "https://www.tiktok.com/@uke.kenya",
  x: "https://x.com/ukekenya",
  facebook: "https://www.facebook.com/share/1RWNZTNihV/",
  email: "", // e.g. "hello@yourdomain.com"
};

/** What the code in the welcome email is worth, e.g. "10% off". Empty: "a discount". */
export const joinDiscount: string = "";

export type UkeEvent = {
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // e.g. "2pm to 6pm"
  where: string;
  what: string;
  ticketUrl?: string; // empty: the button goes to the sign-up form
  image?: string; // e.g. "/events/picnic.jpg" (put the file in /public/events)
};

/** Uke's events, in any order. The soonest one leads the Events section, the rest are listed
 *  under it, and each disappears by itself the day after it happens. To add one, copy this in:
 *
 *  {
 *    title: "Picnic by the lake",
 *    date: "2027-02-14",
 *    time: "2pm to 6pm",
 *    where: "Dunga Beach, Kisumu",
 *    what: "Bring a blanket and a friend.",
 *    ticketUrl: "",
 *    image: "",
 *  },
 */
export const events: UkeEvent[] = [];

/** Shown while there are no upcoming events. */
export const comingSoon = {
  title: "Coming soon",
  when: "Date to be announced",
  where: "Kisumu",
  what: "Our first gathering. Details are on the way.",
};
