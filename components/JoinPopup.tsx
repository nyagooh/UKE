"use client";

import { useEffect, useRef, useState } from "react";
import { JoinForm, POPUP_KEY } from "@/components/JoinForm";
import { Pic } from "@/components/Pic";
import { photos } from "@/lib/photos";

const DELAY = 2000; // milliseconds after landing, counting the time the page took to load

// Across, down (both in %), size, tilt.
const hearts = [
  [6, 9, "1.9rem", -16],
  [86, 6, "1.5rem", 14],
  [46, 88, "1.6rem", -8],
] as const;

/** Opens every time someone lands, unless they've joined on this device or their link goes straight
 *  to the form (weareuke.com/#join). */
function wanted() {
  if (location.hash === "#join") return false;
  try {
    return localStorage.getItem(POPUP_KEY) !== "joined";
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
    const start = (wait: number) => {
      timer = setTimeout(() => {
        // Don't interrupt someone who is already typing or has the menu open.
        const busy = document.activeElement?.matches("input, textarea") || document.querySelector(".nav.menu-open");
        if (busy) start(DELAY);
        else if (wanted()) setOpen(true);
      }, wait);
    };
    start(Math.max(500, DELAY - performance.now()));
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  const close = () => dialog.current?.close();

  // Nothing is downloaded until it opens.
  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      className="popup"
      aria-labelledby="popup-title"
      onClose={() => setOpen(false)}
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
          <Pic photo={photos.portrait} className="popup__polaroid" sizes="260px" />
          <img className="popup__bow" src="/email/bow.png" alt="" width={320} height={250} />
          {hearts.map(([x, y, size, turn], i) => (
            <svg key={i} className="popup__heart" viewBox="-52 -48 104 92" style={{ left: `${x}%`, top: `${y}%`, width: size, rotate: `${turn}deg` }} aria-hidden="true">
              <path d="M0 38C-58 0-48-42-22-42C-8-42 0-30 0-22C0-30 8-42 22-42C48-42 58 0 0 38Z" />
            </svg>
          ))}
        </div>
        <div className="popup__body">
          <h2 id="popup-title">
            Join the <em>fly girls club.</em>
          </h2>
          <p className="popup__intro">
            We&apos;re a community of fly women in the Lake Region: Kisumu, Kisii, Homa Bay, Siaya, Migori, Busia and beyond.
          </p>
          <JoinForm button="Join the community" showEvent={false} />
        </div>
      </div>
    </dialog>
  );
}
