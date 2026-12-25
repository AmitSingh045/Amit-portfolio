"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowDownRight, Copy, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useSmoothScroll } from "@/providers/SmoothScrollProvider";
import { useToast } from "@/providers/ToastProvider";
import styles from "./HeroSection.module.scss";

const HEADLINE_LINES = [
  "ARCHITECTING",
  "SCALABLE BACKENDS",
  "& WEB SYSTEMS.",
];

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const { copyText } = useToast();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

      tl.fromTo(
        "[data-hero-badge]",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7 }
      )
        .fromTo(
          "[data-hero-line]",
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.11,
          },
          "-=0.4"
        )
        .fromTo(
          "[data-hero-fade]",
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.08,
          },
          "-=0.55"
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="hero" ref={sectionRef} className={styles.hero}>
      <div className={styles.inner}>
        {/* Top Availability Badge & Location Tag */}
        <div className={styles.topRow} data-hero-badge>
          <div className={styles.statusBadge}>
            <span className={styles.bracket}>[</span>
            <span className={styles.pulseRing}>
              <span className={styles.pulseDot} />
            </span>
            <span className={styles.statusText}>{PROFILE.availability}</span>
            <span className={styles.bracket}>]</span>
          </div>

          <div className={styles.coordTag}>
            <MapPin size={13} />
            <span>{PROFILE.locations}</span>
          </div>
        </div>

        {/* Role Eyebrow + Oversized Staggered Headline */}
        <div className={styles.headlineWrap} data-speed="0.92">
          <p className={styles.roleEyebrow} data-hero-badge>
            {PROFILE.name} — {PROFILE.role}
          </p>

          <h1 className={styles.headline}>
            {HEADLINE_LINES.map((line, index) => (
              <span key={line} className={styles.lineMask}>
                <span
                  data-hero-line
                  className={[
                    styles.lineInner,
                    index === 1 ? styles.accentLine : "",
                  ].join(" ")}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
        </div>

        {/* Bottom Split: Narrative + CTAs & Quick Contact Card */}
        <div className={styles.bottomGrid}>
          <div className={styles.narrative} data-hero-fade>
            <p className={styles.subtitle}>
              Computer Science &amp; Engineering undergraduate at{" "}
              <span className={styles.highlight}>SOA University (ITER)</span>{" "}
              with strong expertise in Python, Java, Django, and modern web
              development. Building reliable, full-stack applications grounded
              in Data Structures, OOP, and clean MVC architecture.
            </p>

            <div className={styles.ctaGroup}>
              <button
                type="button"
                className={styles.primaryCta}
                data-magnetic
                data-cursor="EXPLORE"
                onClick={() => scrollTo("#showcase", -10)}
              >
                <Sparkles size={16} />
                <span>EXPLORE PROJECTS</span>
                <ArrowDownRight size={16} />
              </button>

              <button
                type="button"
                className={styles.secondaryCta}
                data-magnetic
                data-cursor="EXPLORE"
                onClick={() => scrollTo("#footer")}
              >
                <Mail size={16} />
                <span>GET IN TOUCH</span>
              </button>
            </div>
          </div>

          {/* Quick-Contact & Identity Telemetry Card */}
          <div className={styles.telemetryCard} data-hero-fade data-speed="1.05">
            <div className={styles.telemetryHeader}>
              <span>// QUICK_CONTACT // {PROFILE.monogram}</span>
              <span className={styles.liveTag}>ITER · 8.2 CGPA</span>
            </div>

            <div className={styles.contactActions}>
              <button
                type="button"
                className={styles.copyRow}
                onClick={() => copyText(PROFILE.email, "Email")}
                data-cursor="COPY"
              >
                <span className={styles.copyIcon}>
                  <Mail size={14} />
                </span>
                <span className={styles.copyMeta}>
                  <span className={styles.metricLabel}>EMAIL (CLICK TO COPY)</span>
                  <span className={styles.metricValue}>{PROFILE.email}</span>
                </span>
                <Copy size={13} className={styles.copyGlyph} />
              </button>

              <button
                type="button"
                className={styles.copyRow}
                onClick={() => copyText(PROFILE.phone, "Phone")}
                data-cursor="COPY"
              >
                <span className={styles.copyIcon}>
                  <Phone size={14} />
                </span>
                <span className={styles.copyMeta}>
                  <span className={styles.metricLabel}>PHONE</span>
                  <span className={styles.metricValue}>{PROFILE.phone}</span>
                </span>
                <Copy size={13} className={styles.copyGlyph} />
              </button>
            </div>

            <div className={styles.metricsGrid}>
              <div className={styles.metricCell}>
                <span className={styles.metricLabel}>ORIGIN</span>
                <span className={styles.metricValue}>Jamshedpur, JH</span>
              </div>
              <div className={styles.metricCell}>
                <span className={styles.metricLabel}>CAMPUS</span>
                <span className={styles.metricValue}>Bhubaneswar, OD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Cue */}
      <div className={styles.scrollCue} data-hero-fade>
        <span className={styles.scrollLine} />
        <span className={styles.scrollText}>SCROLL TO INSPECT ENGINEERING FOCUS</span>
      </div>
    </section>
  );
}
