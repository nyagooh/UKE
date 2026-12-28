"use client";

import { useEffect } from "react";

const SELECTOR =
  ".spread__text, .spread__images, .manifesto__words, .manifesto__text, .together__quote, .together__collage, .becoming__image, .becoming__body, .values__head, .experiences__head, .event__img, .event__body, .join__box, .footer__main";

/** Lists whose items arrive one after another. Each item is watched on its own, so on a
 *  phone they appear as you reach them. `columns` is the stagger length. */
const GROUPS: { items: string; columns: number }[] = [
  { items: ".becoming__list li", columns: 6 },
  { items: ".value", columns: 3 },
  { items: ".look__item", columns: 3 },
];

/** The phone calendar row is swiped sideways, where lazy photos would only start loading once
 *  a card is on screen. Fetch them all as the row comes near, so every card is ready. */
function preloadSwipeRow() {
  const row = document.querySelector<HTMLElement>(".look");
  if (!row) return;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      row.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
      io.disconnect();
    },
    { rootMargin: "1200px 0px" }
  );
  io.observe(row);
  return () => io.disconnect();
}

/** Reveals sections as they scroll into view (styles: "Motion" in globals.css).
 *  Content stays visible without JS or when the visitor prefers reduced motion. */
export function Reveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const stopPreload = preloadSwipeRow();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stopPreload;

    const els = [...document.querySelectorAll<HTMLElement>(SELECTOR)];
    const wide = window.matchMedia("(min-width: 761px)").matches;
    for (const { items, columns } of GROUPS) {
      // Swiped sideways on phones: reveal the whole row once, so cards never fade in mid-swipe.
      if (!wide && items === ".look__item") {
        els.push(...document.querySelectorAll<HTMLElement>(".look"));
        continue;
      }
      document.querySelectorAll<HTMLElement>(items).forEach((el, i) => {
        // Single-column phone cards need no delay: they already arrive one at a time.
        if (wide || columns > 3) el.style.setProperty("--i", String(i % columns));
        els.push(el);
      });
    }

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
    return () => {
      io.disconnect();
      stopPreload?.();
    };
  }, []);
  return null;
}
