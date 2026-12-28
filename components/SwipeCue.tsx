"use client";

import { useEffect, useRef, useState } from "react";

/** Phone controls for the calendar row (hidden on larger screens): live count, arrows and a
 *  progress line. The first time the row is seen, the cards also slide a little to show they move. */
export function SwipeCue({ total }: { total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const row = () => ref.current?.parentElement?.querySelector<HTMLElement>(".look") ?? null;
  const step = (el: HTMLElement) => {
    const [a, b] = el.children as unknown as HTMLElement[];
    return b.offsetLeft - a.offsetLeft;
  };

  useEffect(() => {
    const el = row();
    if (!el) return;

    let touched = false;
    const onScroll = () => {
      touched = true;
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
      setIndex(atEnd ? total - 1 : Math.round(el.scrollLeft / step(el)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const phone = window.matchMedia("(max-width: 760px)").matches;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!phone || still || touched) return;
        for (const card of el.children) {
          card.animate(
            { transform: ["none", "translateX(-72px)", "none", "translateX(-36px)", "none"] },
            { duration: 1900, delay: 900, easing: "ease-in-out" }
          );
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [total]);

  const go = (to: number) => {
    const el = row();
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: to * step(el), behavior: still ? "auto" : "smooth" });
  };

  return (
    <div className="swipe" ref={ref}>
      <p className="swipe__text">
        <b>Swipe to explore</b>
        <span>
          {index + 1} of {total}
        </span>
      </p>
      <button type="button" aria-label="Previous experience" disabled={index === 0} onClick={() => go(index - 1)}>
        ←
      </button>
      <button type="button" aria-label="Next experience" disabled={index === total - 1} onClick={() => go(index + 1)}>
        →
      </button>
      <i className="swipe__line" aria-hidden="true" />
    </div>
  );
}
