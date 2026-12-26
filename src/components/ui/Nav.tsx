"use client";

import { useEffect, useRef, useState } from "react";
import { copy, navLinks, profile } from "@/data/profile";
import ChapterLink from "./ChapterLink";
import MobileMenu from "./MobileMenu";
import styles from "./Nav.module.scss";

export default function Nav() {
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Hides on the way down, returns on the way up. Written straight to the
  // DOM so scrolling never re-renders React.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      headerRef.current?.toggleAttribute("data-hidden", y > last && y > 80);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header ref={headerRef} className={styles.header}>
        <nav className={styles.nav} aria-label="Main">
          <ChapterLink href="#top" className={styles.name}>
            {profile.name}
          </ChapterLink>
          <a href={`mailto:${profile.email}`} className={styles.email}>
            {profile.email}
          </a>
          <ul className={styles.links}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <ChapterLink href={link.href} className={styles.link}>
                  {link.label}
                </ChapterLink>
              </li>
            ))}
            <li>
              <a href={profile.cv} className={styles.cv}>
                {copy.contact.cv}
              </a>
            </li>
          </ul>
          <button
            ref={menuButtonRef}
            type="button"
            className={styles.menuButton}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            {copy.menu.open}
          </button>
        </nav>
      </header>
      <MobileMenu
        open={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          menuButtonRef.current?.focus({ preventScroll: true });
        }}
      />
    </>
  );
}
