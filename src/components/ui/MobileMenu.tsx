"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { copy, navLinks, profile } from "@/data/profile";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import WebArt from "@/components/art/WebArt";
import ChapterLink from "./ChapterLink";
import styles from "./MobileMenu.module.scss";

interface Props {
  open: boolean;
  onClose: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function MobileMenu({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    // The menu does not exist above this width, so do not leave the page locked.
    const wide = window.matchMedia("(min-width: 768px)");
    wide.addEventListener("change", onClose);
    return () => {
      wide.removeEventListener("change", onClose);
      unlockScroll();
    };
    // onClose only sets state, so a new identity does not matter here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const items = panelRef.current?.querySelectorAll<HTMLElement>("a, button");
    if (!items?.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={panelRef}
          className={styles.panel}
          role="dialog"
          aria-modal="true"
          aria-label={copy.menu.open}
          onKeyDown={onKeyDown}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.24, ease: EASE }}
        >
          <WebArt className={styles.web} seed={5} spokes={14} rings={9} />
          <div className={styles.top}>
            <span className={styles.name}>{profile.name}</span>
            <button type="button" className={styles.close} onClick={onClose}>
              {copy.menu.close}
            </button>
          </div>
          <ul className={styles.links}>
            {[...navLinks, { label: copy.contact.cv, href: profile.cv }].map((link) => (
              <li key={link.href}>
                <ChapterLink href={link.href} className={styles.link} onClick={onClose}>
                  {link.label}
                </ChapterLink>
              </li>
            ))}
          </ul>
        </m.div>
      )}
    </AnimatePresence>
  );
}
