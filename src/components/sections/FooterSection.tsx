"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Copy, FileText, Mail, Phone } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useSmoothScroll } from "@/providers/SmoothScrollProvider";
import { useToast } from "@/providers/ToastProvider";
import styles from "./FooterSection.module.scss";

gsap.registerPlugin(ScrollTrigger);

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const { copyText } = useToast();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-footer-parallax]",
        { y: 70, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 85%",
            end: "bottom bottom",
            scrub: 0.8,
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer id="footer" ref={footerRef} className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topPanel} data-footer-parallax>
          <div className={styles.statusCol}>
            <span className={styles.kicker}>
              /INITIATE_CONTACT // {PROFILE.monogram}
            </span>
            <p className={styles.bio}>
              {PROFILE.role}. {PROFILE.locationsDetailed}. Open to Software
              Engineering &amp; Backend internships for the Class of 2028.
            </p>
          </div>

          <div className={styles.linksGrid}>
            <button
              type="button"
              onClick={() => copyText(PROFILE.email, "Email")}
              className={styles.socialLink}
              data-cursor="COPY"
              data-magnetic
            >
              <Mail size={16} />
              <span>{PROFILE.email}</span>
              <Copy size={14} />
            </button>

            <button
              type="button"
              onClick={() => copyText(PROFILE.phone, "Phone")}
              className={styles.socialLink}
              data-cursor="COPY"
              data-magnetic
            >
              <Phone size={16} />
              <span>{PROFILE.phone}</span>
              <Copy size={14} />
            </button>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              data-cursor="VIEW"
              data-magnetic
            >
              <GitHubIcon />
              <span>GitHub ({PROFILE.githubHandle})</span>
              <ArrowUpRight size={15} />
            </a>

            <a
              // Replace with your exact LinkedIn profile URL in src/data/profile.ts
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              data-cursor="VIEW"
              data-magnetic
            >
              <LinkedInIcon />
              <span>LinkedIn Profile</span>
              <ArrowUpRight size={15} />
            </a>

            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              data-cursor="VIEW"
              data-magnetic
            >
              <FileText size={16} />
              <span>View Resume / CV</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        {/* Oversized Editorial Brand Typography */}
        <div className={styles.giantTitleWrap} data-footer-parallax>
          <h2 className={styles.giantTitle}>{PROFILE.name}</h2>
        </div>

        {/* Footer Metadata Row (Left / Center / Right) */}
        <div className={styles.bottomBar}>
          <span className={styles.metaText}>{PROFILE.locations}</span>

          <div className={styles.metaCenter}>
            <button
              type="button"
              className={styles.inlineAction}
              onClick={() => copyText(PROFILE.email, "Email")}
              data-cursor="COPY"
            >
              {PROFILE.email}
            </button>
            <span className={styles.sep}>·</span>
            <button
              type="button"
              className={styles.inlineAction}
              onClick={() => copyText(PROFILE.phone, "Phone")}
              data-cursor="COPY"
            >
              {PROFILE.phone}
            </button>
          </div>

          <div className={styles.metaRight}>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
              data-cursor="VIEW"
            >
              GitHub ({PROFILE.githubHandle})
            </a>
            <span className={styles.sep}>·</span>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
              data-cursor="VIEW"
            >
              LinkedIn
            </a>
            <span className={styles.sep}>·</span>
            <button
              type="button"
              className={styles.backToTop}
              data-cursor="TOP"
              data-magnetic
              onClick={() => scrollTo(0)}
            >
              Back to Top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
