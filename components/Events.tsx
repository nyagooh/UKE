"use client";

import { useEffect, useState } from "react";
import { Pic } from "@/components/Pic";
import { photos, type Photo } from "@/lib/photos";
import { comingSoon, eventDay, kenyanDay, links, upcoming } from "@/lib/site";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The page is built once per deploy, so the visitor's browser checks today's date again and
 *  drops events that have passed since. */
export function Events({ builtOn }: { builtOn: string }) {
  const [today, setToday] = useState(builtOn);
  useEffect(() => setToday(kenyanDay()), []);

  const [next, ...later] = upcoming(today);
  const poster: Photo | undefined = next?.image
    ? { src: next.image, alt: `Poster for the ${next.title}`, credit: "", w: 1024, h: 1280 }
    : undefined;

  return (
    <section className="event" id="events">
      {poster ? (
        <a className="event__img event__img--poster" href={next.ticketUrl || "#join"} {...(next.ticketUrl ? ext : {})}>
          <Pic photo={poster} sizes="(min-width: 761px) 45vw, 90vw" />
        </a>
      ) : (
        <Pic photo={photos.event} className="event__img" sizes="(min-width: 761px) 45vw, 90vw" />
      )}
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
          {next?.price && (
            <div>
              <dt>Tickets</dt>
              <dd>{next.price}</dd>
            </div>
          )}
        </dl>
        {next?.expect && (
          <div className="event__expect">
            <h3>What to expect</h3>
            <ul>
              {next.expect.map((x) => (
                <li key={x.title}>
                  <b>{x.title}</b> {x.text}
                </li>
              ))}
            </ul>
          </div>
        )}
        {!next?.ticketUrl && (
          <p className="event__note">Join the community to be the first to hear when tickets open.</p>
        )}
        <div className="event__actions">
          {next?.ticketUrl ? (
            <a href={next.ticketUrl} className="btn btn--aubergine" {...ext}>
              Save my seat <span aria-hidden="true">↗</span>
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
  );
}
