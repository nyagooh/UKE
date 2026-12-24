"use client";

import { useEffect } from "react";

const SELECTOR =
  ".spread__text, .spread__images, .manifesto__words, .manifesto__text, .together__quote, .becoming__body, .value, .experiences__head, .look__item, .event__img, .event__body, .join__box, .together__collage, .footer__main";

/** Fades sections in as they scroll into view. Content stays visible without JS. */
export function Reveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const els = document.querySelectorAll<HTMLElement>(SELECTOR);
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
