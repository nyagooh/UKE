"use client";

import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const items = [
  { href: "#about", label: "About" },
  { href: "#experiences", label: "Experiences" },
  { href: "#events", label: "Events" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    // Turning a tablet to landscape swaps in the full nav, so close the phone menu.
    const wide = window.matchMedia("(min-width: 761px)");
    const onWide = () => wide.matches && setOpen(false);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <>
      <header className={`nav${scrolled ? " is-scrolled" : ""}${open ? " menu-open" : ""}`}>
        <a href="#top" className="nav__logo" aria-label="Uke home">
          <Logo />
        </a>
        <nav className="nav__links" aria-label="Main">
          {items.map((i) => (
            <a key={i.href} href={i.href}>
              {i.label}
            </a>
          ))}
          <a href="#join" className="nav__cta">
            Join the community
          </a>
        </nav>
        <button
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>
      <div className={`mobile-menu${open ? " is-open" : ""}`} id="mobile-menu" inert={!open}>
        <div className="mobile-menu__shade" onClick={() => setOpen(false)} />
        <nav className="mobile-menu__sheet" aria-label="Menu">
          {items.map((i) => (
            <a key={i.href} href={i.href} onClick={() => setOpen(false)}>
              {i.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
