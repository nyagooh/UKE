"use client";

import { useEffect, useRef, useState } from "react";
import { JoinForm, POPUP_KEY } from "@/components/JoinForm";
import { Pic } from "@/components/Pic";
import { photos } from "@/lib/photos";
import { eventDay, upcoming } from "@/lib/site";

const DELAY = 2500; // long enough to see the cover first
const QUIET_DAYS = 7; // after closing it

// Across, down (both in %), size, tilt.
const hearts = [
  [6, 9, "1.9rem", -16],
  [86, 6, "1.5rem", 14],
  [46, 88, "1.6rem", -8],
] as const;

/** Should this visitor see the pop-up? Not if they've joined, closed it this week, or came for a
 *  particular part of the page (weareuke.com/#join, for example). */
function wanted() {
  if (location.hash.length > 1) return false;
  try {
    const seen = localStorage.getItem(POPUP_KEY);
    return seen !== "joined" && !(Date.now() - Number(seen) < QUIET_DAYS * 86_400_000);
  } catch {
    return true;
  }
}

/** The "join the community" invitation that opens shortly after someone lands on the site. */
export function JoinPopup() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!wanted()) return;
    let timer: ReturnType<typeof setTimeout>;
    const start = () => {
      timer = setTimeout(() => {
        // Don't interrupt someone who is already typing or has the menu open.
        const busy = document.activeElement?.matches("input, textarea") || document.querySelector(".nav.menu-open");
        if (busy) start();
        else if (wanted()) setOpen(true);
      }, DELAY);
    };
    start();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function onClose() {
    setOpen(false);
    try {
      if (localStorage.getItem(POPUP_KEY) !== "joined") localStorage.setItem(POPUP_KEY, String(Date.now()));
    } catch {}
  }
  const close = () => dialog.current?.close();

  // Nothing is downloaded until it opens.
  if (!open) return null;
  const [next] = upcoming();
  return (
    <dialog
      ref={dialog}
      className="popup"
      aria-labelledby="popup-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && close()}
    >
      <div className="popup__card">
        <button type="button" className="popup__close" onClick={close} aria-label="Close">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m2 2 12 12M14 2 2 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
        <div className="popup__art">
          <Pic photo={photos.event} className="popup__polaroid" sizes="260px" focus="60% 40%" />
          <Pic
            photo={next?.image ? { src: next.image, alt: `Poster for the ${next.title}`, credit: "", w: 1024, h: 1280 } : photos.portrait}
            className="popup__polaroid"
            sizes="260px"
          />
          <img className="popup__bow" src="/email/bow.png" alt="" width={320} height={250} />
          {hearts.map(([x, y, size, turn], i) => (
            <svg key={i} className="popup__heart" viewBox="-52 -48 104 92" style={{ left: `${x}%`, top: `${y}%`, width: size, rotate: `${turn}deg` }} aria-hidden="true">
              <path d="M0 38C-58 0-48-42-22-42C-8-42 0-30 0-22C0-30 8-42 22-42C48-42 58 0 0 38Z" />
            </svg>
          ))}
        </div>
        <div className="popup__body">
          <h2 id="popup-title">
            You can <em>sit with us.</em>
          </h2>
          <p className="popup__intro">
            Uke is where Kisumu&apos;s girls find their girls. Join free, and be first to hear about every gathering.
          </p>
          <JoinForm button="Count me in" />
          {next && (
            <p className="popup__next">
              First up: <b>{next.title}</b>, {eventDay(next.date)}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
