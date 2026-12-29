"use client";

import { useEffect, useState } from "react";
import { Pic } from "@/components/Pic";
import { photos, type Photo } from "@/lib/photos";
import { comingSoon, events, kenyanDay, links } from "@/lib/site";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const eventDay = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(date));

/** The page is built once per deploy, so the visitor's browser checks today's date again and
 *  drops events that have passed since. */
export function Events({ builtOn }: { builtOn: string }) {
  const [today, setToday] = useState(builtOn);
  useEffect(() => setToday(kenyanDay()), []);

  const [next, ...later] = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const eventPhoto: Photo = next?.image
    ? { src: next.image, alt: next.title, credit: "", w: 1200, h: 1500 }
    : photos.event;

  return (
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
  );
}
