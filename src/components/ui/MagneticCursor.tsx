"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "./MagneticCursor.module.scss";

export default function MagneticCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const dotPos = useRef({ x: -100, y: -100 });
  const activeMagneticEl = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || prefersReducedMotion) {
      return;
    }

    setEnabled(true);

    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      setIsVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest<HTMLElement>("[data-cursor]");
      const nextLabel = cursorTarget?.dataset.cursor ?? "";
      setLabel(nextLabel);

      // Magnetic pull on [data-magnetic] controls
      const magneticEl = target?.closest<HTMLElement>("[data-magnetic]");
      if (activeMagneticEl.current && activeMagneticEl.current !== magneticEl) {
        activeMagneticEl.current.style.transform = "";
      }
      activeMagneticEl.current = magneticEl ?? null;

      if (magneticEl) {
        const rect = magneticEl.getBoundingClientRect();
        const strength = parseFloat(magneticEl.dataset.magneticStrength ?? "0.28");
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        magneticEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      }
    };

    const handlePointerDown = () => setIsPressed(true);
    const handlePointerUp = () => setIsPressed(false);
    const handlePointerLeave = () => {
      setIsVisible(false);
      setLabel("");
      if (activeMagneticEl.current) {
        activeMagneticEl.current.style.transform = "";
        activeMagneticEl.current = null;
      }
    };

    const render = () => {
      // Smooth spring-lagged outer ring
      currentPos.current.x +=
        (targetPos.current.x - currentPos.current.x) * 0.16;
      currentPos.current.y +=
        (targetPos.current.y - currentPos.current.y) * 0.16;

      // Crisp inner dot
      dotPos.current.x += (targetPos.current.x - dotPos.current.x) * 0.55;
      dotPos.current.y += (targetPos.current.y - dotPos.current.y) * 0.55;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("mouseleave", handlePointerLeave);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
      if (activeMagneticEl.current) {
        activeMagneticEl.current.style.transform = "";
      }
    };
  }, []);

  if (!enabled) return null;

  const hasLabel = label.length > 0;

  return (
    <>
      <div
        ref={cursorRef}
        aria-hidden="true"
        className={[
          styles.ring,
          hasLabel ? styles.pill : "",
          isPressed ? styles.pressed : "",
          isVisible ? styles.visible : styles.hidden,
        ].join(" ")}
      >
        <span ref={labelRef} className={styles.label}>
          {label}
        </span>
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={[
          styles.dot,
          hasLabel ? styles.dotHidden : "",
          isVisible ? styles.visible : styles.hidden,
        ].join(" ")}
      />
    </>
  );
}
