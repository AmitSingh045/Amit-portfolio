"use client";

import React from "react";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useSmoothScroll } from "@/providers/SmoothScrollProvider";
import { useToast } from "@/providers/ToastProvider";
import styles from "./Navbar.module.scss";

const NAV_LINKS = [
  { label: "Overview", href: "#hero" },
  { label: "Core Focus", href: "#workflow" },
  { label: "Projects", href: "#showcase" },
  { label: "Contact", href: "#footer" },
];

export default function Navbar() {
  const { scrollTo } = useSmoothScroll();
  const { copyText } = useToast();

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Primary Navigation">
        <a
          href="#hero"
          className={styles.brand}
          onClick={(e) => {
            e.preventDefault();
            scrollTo(0);
          }}
        >
          <span className={styles.brandDot} />
          <span className={styles.brandText}>{PROFILE.monogram}</span>
        </a>

        <div className={styles.links}>
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.link}
              data-magnetic
              data-magnetic-strength="0.18"
              onClick={(e) => {
                e.preventDefault();
                scrollTo(item.href, -20);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.emailPill}
            onClick={() => copyText(PROFILE.email, "Email")}
            title="Click to copy email"
            data-cursor="COPY"
          >
            <Mail size={13} />
            <span>{PROFILE.email}</span>
          </button>

          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.cvButton}
            data-cursor="VIEW"
            data-magnetic
          >
            <FileText size={14} />
            <span>CV</span>
          </a>

          <button
            type="button"
            className={styles.ctaButton}
            data-cursor="EXPLORE"
            data-magnetic
            onClick={() => scrollTo("#footer")}
          >
            <span>Get in Touch</span>
            <ArrowUpRight size={15} />
          </button>
        </div>
      </nav>
    </header>
  );
}
