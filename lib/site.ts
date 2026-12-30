/* =========================================================
   UKE site settings: edit this file to update links and the
   next event. Empty links are hidden on the site.
   ========================================================= */

/** The live address of the site, used for canonical links, the sitemap, share cards and emails. */
export const siteUrl = "https://www.weareuke.com";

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
  email: "hello@weareuke.com",
};

/** The welcome discount, in percent: 10 means "10% off". While it's 0, sign-ups stay closed, because
 *  the welcome email promises an amount. Changing it only affects codes made from then on. */
export const discountPercent: number = 10;

/** Which event new codes are for. Change it after the first one, e.g. to "second-gathering". */
export const codeEvent = "first-gathering";

/** Today in Kenya, as YYYY-MM-DD, so an event stays up until its day is over there. */
export const kenyanDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });

export type UkeEvent = {
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // e.g. "2pm to 6pm"
  where: string;
  what: string;
  price?: string; // e.g. "KES 1,500 (limited slots)"
  expect?: { title: string; text?: string }[]; // the "What to expect" list
  ticketUrl?: string; // empty: the button goes to the sign-up form
  image?: string; // e.g. "/events/picnic.jpg" (put the file in /public/events). Posters are 4:5
};

/** Uke's events, in any order. The soonest one leads the Events section, the welcome email and the
 *  join pop-up. The rest are listed under it, and each disappears by itself the day after it happens. */
export const events: UkeEvent[] = [
  {
    title: "2027 Vision Board Party",
    date: "2027-01-30",
    time: "12 noon to 4pm",
    where: "Milimani, Kisumu",
    what: "An afternoon of dreaming up your 2027, with good company. All creative materials and stationery are provided.",
    price: "KES 1,500 (limited slots)",
    expect: [
      { title: "Dream it. Board it.", text: "Create your 2027 vision board." },
      { title: "Make your 2027 bingo card." },
      { title: "Dear Future Me...", text: "Write a letter to your future self." },
      { title: "Pose & play.", text: "Capture the moments at our photo booth." },
      { title: "Eat. Sip. Groove.", text: "Great food, drinks and music." },
    ],
    ticketUrl: "https://weareuke.hustlesasa.shop/products/6b350445dc5bee81ff513224",
    image: "/events/vision-board-party.jpg",
  },
];

/** Events that haven't happened yet, soonest first. */
export const upcoming = (today = kenyanDay()) =>
  events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));

/** "Saturday 30 January" */
export const eventDay = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(date))
    .replace(",", "");

/** Shown while there are no upcoming events. */
export const comingSoon = {
  title: "Coming soon",
  when: "Date to be announced",
  where: "Kisumu",
  what: "Our first gathering. Details are on the way.",
};
