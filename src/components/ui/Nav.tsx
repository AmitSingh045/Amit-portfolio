"use client";

import { useEffect, useRef, useState } from "react";
import { navLinks, profile } from "@/data/profile";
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
          <a href="#top" className={styles.name}>
            {profile.name}
          </a>
          <ul className={styles.links}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={styles.link}>
                  {link.label}
                </a>
              </li>
            ))}
            <li className={styles.cv}>
              <a href={profile.cv} className={styles.link}>
                CV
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
            Menu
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
