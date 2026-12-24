/* =========================================================
   UKE site settings: edit this file to update links and the
   next event. Empty links are hidden on the site.
   ========================================================= */

/** The live address of the site, used for canonical links, the sitemap and share cards.
 *  Set NEXT_PUBLIC_SITE_URL in your hosting settings (e.g. https://uke.co.ke). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Search and share copy. Keep the description under ~160 characters. */
export const seo = {
  title: "Uke | A women's social collective in Kisumu, Kenya",
  shortTitle: "Uke",
  description:
    "Uke is a women-centred social collective in Kisumu, Kenya. Picnics, book circles, creative workshops, outings and retreats for women to connect and simply be.",
  tagline: "A space for women to connect, explore and simply be.",
};

export const links = {
  instagram: "", // e.g. "https://instagram.com/uke.collective"
  tiktok: "",
  whatsapp: "", // e.g. a WhatsApp Channel or Community invite link
  shop: "", // merchandise store; shows "soon" until set
  email: "", // e.g. "hello@yourdomain.com"
};

export const nextEvent = {
  title: "Coming soon",
  when: "Date to be announced",
  where: "Kisumu",
  what: "Our first gathering. Details are on the way.",
  ticketUrl: "", // when tickets open, the button links here instead of to the sign-up form
  image: "", // e.g. "/events/picnic.jpg" (put the file in /public/events); empty shows an editorial still life
};
