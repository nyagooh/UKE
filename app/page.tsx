import { JoinForm } from "@/components/JoinForm";
import { Logo } from "@/components/Logo";
import { Nav } from "@/components/Nav";
import { Pic } from "@/components/Pic";
import { Reveal } from "@/components/Reveal";
import { SwipeCue } from "@/components/SwipeCue";
import { Swirl } from "@/components/Swirl";
import { photoCredits, photos, type Photo } from "@/lib/photos";
import { comingSoon, events, links, seo, siteUrl } from "@/lib/site";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const women = [
  "The woman in corporate, navigating her professional journey.",
  "The woman building a business or chasing an idea.",
  "The woman fresh out of university, finding her feet.",
  "The woman exploring new interests and working out what she wants.",
  "The woman taking a break, rediscovering herself or starting over.",
  "The woman who simply wants new friends and to see her city differently.",
];
const numerals = ["i.", "ii.", "iii.", "iv.", "v.", "vi."];

const values = [
  {
    title: "Belonging",
    text: "You don't have to prove anything to belong. Come as yourself, whatever your background, achievements or current season.",
  },
  {
    title: "Becoming",
    text: "Women are always evolving. There's room here to explore, try new things, change your mind and embrace every season of life.",
  },
  {
    title: "Connection",
    text: "Real friendships grow when we meet outside our usual circles, beyond work, relationships and the expected.",
  },
];

const experiences: { title: string; text: string; photo: Photo; focus?: string }[] = [
  { title: "Social gatherings", text: "Picnics, brunches, games afternoons, themed gatherings and social mixers.", photo: photos.social, focus: "58% 50%" },
  { title: "Interest-based circles", text: "Reading clubs, film discussions, hobby groups and shared-interest meetups.", photo: photos.reading, focus: "50% 50%" },
  { title: "Creative & cultural", text: "Art sessions, craft and pottery workshops, food experiences, culture.", photo: photos.culture, focus: "50% 50%" },
  { title: "Outings & exploration", text: "City explorations, day trips, the outdoors, and discovering more of where we live.", photo: photos.outing, focus: "50% 50%" },
  { title: "Retreats & escapes", text: "Weekend getaways and curated retreats: longer time together, deeper connection.", photo: photos.retreat, focus: "50% 50%" },
  { title: "Conversations", text: "Informal, themed dialogues on identity, culture, relationships and everyday life.", photo: photos.conversation, focus: "50% 50%" },
];

const mailto = (e: string) => (e.startsWith("mailto:") ? e : `mailto:${e}`);
const pad = (n: number) => String(n).padStart(2, "0");

const eventDay = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(date));

// Rebuild the page hourly, so events that have passed drop off without a new deploy.
export const revalidate = 3600;

export default function Home() {
  // Dates are compared in Kenyan time, so an event stays up until its day is over there.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
  const [next, ...later] = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const eventPhoto: Photo = next?.image
    ? { src: next.image, alt: next.title, credit: "", w: 1200, h: 1500 }
    : photos.event;

  // Structured data: tells search engines who Uke is and where it is.
  const sameAs = [links.instagram, links.tiktok, links.x, links.facebook].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Uke",
        url: siteUrl,
        logo: `${siteUrl}/uke-logo.svg`,
        description: seo.description,
        slogan: seo.tagline,
        address: { "@type": "PostalAddress", addressLocality: "Kisumu", addressCountry: "KE" },
        areaServed: ["Kisumu", "Lake Region, Kenya"],
        ...(links.email ? { email: links.email.replace(/^mailto:/, "") } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Uke",
        inLanguage: "en-KE",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Nav />
      <Reveal />

      <main id="top">
        {/* ============ COVER ============ */}
        <section className="cover">
          <div className="cover__frame">
            <Pic photo={photos.cover} className="cover__bg" sizes="(min-width: 761px) 100vw, 180vw" priority />
            <h1 className="cover__logo">
              <span className="visually-hidden">Uke: a women-centred social collective in Kisumu, Kenya</span>
              <Logo />
            </h1>
            <div className="cover__copy">
              <p className="cover__eyebrow">A women-centred social collective</p>
              <p className="cover__statement">
                A space for women to <em>connect,</em> <em>explore</em> and simply <em>be.</em>
              </p>
              <div className="cover__actions">
                <a href="#events" className="btn btn--butter">
                  Explore our next event <span aria-hidden="true">↗</span>
                </a>
                <a href="#join" className="btn btn--ghost">
                  Join the community
                </a>
              </div>
            </div>
            <a href="#about" className="cover__down" aria-label="Scroll to What is Uke?">
              <svg viewBox="0 0 16 22" aria-hidden="true">
                <path d="M8 1v19M2 14.5 8 20.5l6-6" fill="none" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </a>
          </div>
        </section>

        {/* ============ WHAT IS UKE (spread) ============ */}
        <section className="spread" id="about">
          <div className="spread__text">
            <p className="label">What is Uke?</p>
            <h2 className="spread__lede">
              Uke is a women-centred social collective creating intentional spaces for women to experience the{" "}
              <em>joy of community.</em>
            </h2>
            <div className="spread__cols">
              <p className="dropcap">
                Through thoughtfully curated social, cultural and lifestyle experiences, we bring women together beyond
                their usual circles: to find their people, discover new interests and, most importantly, enjoy being
                together.
              </p>
              <p>
                Not every gathering needs to produce an outcome. Not every conversation needs to be meaningful.
                Sometimes, the whole point is simply to be together. Rooted in Kisumu, Kenya, for women across the
                Lake Region and beyond.
              </p>
            </div>
          </div>
          <div className="spread__images">
            <Pic
              photo={photos.portrait}
              className="spread__main"
              sizes="(min-width: 761px) 40vw, 90vw"
            />
            <Pic
              photo={photos.smiling}
              className="spread__inset"
              sizes="(min-width: 761px) 18vw, 50vw"
            />
          </div>
        </section>

        {/* ============ JOY. COMMUNITY. BEING. ============ */}
        <section className="manifesto">
          <h2 className="manifesto__words">
            <span>
              Joy.
              <span className="inline-pic">
                <Pic photo={photos.joyFace} sizes="20vw" focus="50% 50%" />
              </span>
            </span>
            <span>Community.</span>
            <span>
              <span className="inline-pic inline-pic--wide">
                <Pic photo={photos.beingFace} sizes="20vw" focus="50% 50%" />
              </span>
              <em>Being.</em>
            </span>
          </h2>
          <div className="manifesto__text">
            <p>
              We believe friendship, companionship, leisure, belonging and joy are essential parts of women&apos;s lives,
              not optional extras.
            </p>
            <p className="manifesto__pull">
              Life asks women to do so much. Uke is a reminder that there should always be room to laugh, explore, and
              simply enjoy&nbsp;being.
            </p>
          </div>
        </section>

        {/* ============ TOGETHER (quote) ============ */}
        <section className="together">
          <blockquote className="together__quote">
            <span className="together__mark" aria-hidden="true">&ldquo;</span>
            <p className="together__text">
              Sometimes, the whole point is to be <em>together.</em>
            </p>
            <cite>Friendship, companionship, leisure and joy are not optional extras.</cite>
          </blockquote>
          <div className="together__collage">
            <Pic
              photo={photos.together}
              className="together__img"
              sizes="(min-width: 761px) 40vw, 90vw"
              focus="58% 40%"
            />
            <Pic photo={photos.phone} className="together__inset" sizes="200px" focus="50% 50%" />
            <svg className="together__stamp" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="stamp-circle" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
              </defs>
              <text>
                <textPath href="#stamp-circle" textLength="462">Joy · Community · Being · Joy · Community · Being ·</textPath>
              </text>
            </svg>
          </div>
        </section>

        {/* ============ BECOMING ============ */}
        <section className="becoming">
          <div className="becoming__image">
            <Pic
              photo={photos.becoming}
              sizes="(min-width: 761px) 50vw, 100vw"
              focus="50% 60%"
            />
          </div>
          <div className="becoming__body">
            <p className="label">For the becoming woman</p>
            <h2>
              A space for women who are <em>becoming.</em>
            </h2>
            <p className="becoming__intro">
              Whether you&apos;re building a career, starting a business, figuring things out, taking a break or
              beginning again, there is room for you here.
            </p>
            <ul className="becoming__list">
              {women.map((w, i) => (
                <li key={w}>
                  <span>{numerals[i]}</span>
                  {w}
                </li>
              ))}
            </ul>
            <div className="becoming__close">
              <Swirl className="becoming__swirl" />
              <p>
                You don&apos;t have to have it all figured out. You don&apos;t have to be working towards anything.
              </p>
              <p className="becoming__belong">
                You belong here, <em>as you are.</em>
              </p>
            </div>
          </div>
        </section>

        {/* ============ VALUES ============ */}
        <section className="values">
          <div className="values__head">
            <p className="label">What guides us</p>
            <h2>
              Three things we hold <em>close.</em>
            </h2>
          </div>
          <div className="values__grid">
            {values.map((v, i) => (
              <article className={`value value--${i + 1}`} key={v.title}>
                <span className="value__num">{pad(i + 1)}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ============ EXPERIENCES (lookbook) ============ */}
        <section className="experiences" id="experiences">
          <div className="experiences__head">
            <p className="label">The Uke calendar</p>
            <h2>
              Some gatherings are reflective. Others are <em>completely unserious.</em>
            </h2>
            <p>There&apos;s room for all of it, across Kisumu and the Lake Region.</p>
          </div>
          <SwipeCue total={experiences.length} />
          <div className="look">
            {experiences.map((x, i) => (
              <article className="look__item" key={x.title}>
                <span className="look__lace" aria-hidden="true" />
                <Pic photo={x.photo} sizes="(min-width: 1025px) 30vw, (min-width: 761px) 45vw, 78vw" focus={x.focus} />
                <div className="look__meta">
                  <span className="look__num">{pad(i + 1)}</span>
                  <h3>{x.title}</h3>
                </div>
                <p>{x.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ============ NEXT EVENT (edit in lib/site.ts) ============ */}
        <section className="event" id="events">
          <Pic
            photo={eventPhoto}
            className="event__img"
            sizes="(min-width: 761px) 45vw, 90vw"
          />
          <div className="event__body">
            <p className="label">Next gathering</p>
            <h2 className="event__title">
              {next?.title ?? comingSoon.title}
              <span>.</span>
            </h2>
            <dl className="event__details">
              <div>
                <dt>When</dt>
                <dd>{next ? [eventDay(next.date), next.time].filter(Boolean).join(", ") : comingSoon.when}</dd>
              </div>
              <div>
                <dt>Where</dt>
                <dd>{(next ?? comingSoon).where}</dd>
              </div>
              <div>
                <dt>What</dt>
                <dd>{(next ?? comingSoon).what}</dd>
              </div>
            </dl>
            {!next?.ticketUrl && (
              <p className="event__note">Join the community to be the first to hear when tickets open.</p>
            )}
            <div className="event__actions">
              {next?.ticketUrl ? (
                <a href={next.ticketUrl} className="btn btn--aubergine" {...ext}>
                  Get tickets
                </a>
              ) : (
                <a href="#join" className="btn btn--aubergine">
                  Get notified
                </a>
              )}
              {links.instagram && (
                <a href={links.instagram} className="btn btn--line" {...ext}>
                  Follow along
                </a>
              )}
            </div>
            {later.length > 0 && (
              <div className="event__later">
                <h3>Also coming up</h3>
                <ul>
                  {later.map((e) => (
                    <li key={e.date + e.title}>
                      <p className="event__day">{[eventDay(e.date), e.time].filter(Boolean).join(", ")}</p>
                      <p className="event__name">{e.title}</p>
                      <p>{e.where}</p>
                      {e.ticketUrl && (
                        <a href={e.ticketUrl} {...ext}>
                          Get tickets<span className="visually-hidden"> for {e.title}</span>
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* ============ JOIN ============ */}
        <section className="join" id="join">
          <div className="join__box">
            <Pic photo={photos.gaze} className="join__img join__img--left" sizes="(min-width: 761px) 35vw, 90vw" focus="50% 25%" />
            <div className="join__body">
              <p className="join__masthead">The Uke List</p>
              <h2>
                Find your <em>people.</em>
              </h2>
              <p className="join__intro">
                New gatherings, circles and everything in between, first. Free. Just your first name and email.
              </p>
              <JoinForm />
            </div>
            <Pic photo={photos.bigSmile} className="join__img join__img--right" sizes="(min-width: 761px) 25vw, 50vw" focus="30% 20%" />
          </div>
        </section>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="footer">
        <div className="footer__main">
          <div className="footer__brand">
            <Logo className="footer__logo" />
            <p>
              Come for the experiences. <em>Stay for the sisterhood.</em>
            </p>
          </div>
          <div className="footer__cols">
            <div>
              <p className="footer__label">Explore</p>
              <ul>
                <li><a href="#about">About</a></li>
                <li><a href="#experiences">Experiences</a></li>
                <li><a href="#events">Events</a></li>
                <li><a href="#join">Join the community</a></li>
              </ul>
            </div>
            <div>
              <p className="footer__label">Follow</p>
              <ul>
                {(
                  [
                    ["Instagram", links.instagram],
                    ["TikTok", links.tiktok],
                    ["X", links.x],
                    ["Facebook", links.facebook],
                  ] as const
                ).filter(([, url]) => url).map(([name, url]) => (
                  <li key={name}>
                    <a href={url} {...ext}>{name}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="footer__label">Contact</p>
              <ul>
                {links.email && (
                  <li>
                    <a href={mailto(links.email)}>{links.email.replace(/^mailto:/, "")}</a>
                  </li>
                )}
                <li>Kisumu, Kenya</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer__wordmark" aria-hidden="true">
          <Logo />
        </div>

        <div className="footer__bar">
          <p>© {new Date().getFullYear()} Uke. All rights reserved.</p>
          {photoCredits.length > 0 && (
            <details className="footer__credits">
              <summary>Photo credits</summary>
              <p>{photoCredits.join(" · ")}</p>
            </details>
          )}
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
