"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/data/profile";
import { gsap } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import { stage } from "@/lib/stage";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./Projects.module.scss";

export interface ShotFile {
  alt: string;
  large: string;
  small?: string;
}

/**
 * The screenshots of one project. In the city their panels are drawn by the
 * scene, and these buttons follow them. A click brings one forward.
 */
export default function Shots({ shots }: { shots: readonly ShotFile[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const source = useRef<HTMLButtonElement | null>(null);
  const leaving = useRef(false);
  const [shown, setShown] = useState(shots[0]);
  const reduced = useReducedMotion();

  // Fetched while the page is still being read, so a slow or broken connection
  // later on does not leave a billboard empty. The browser keeps the answer.
  useEffect(() => {
    let timer = 0;
    const early = () => {
      timer = window.setTimeout(() => {
        for (const { small } of shots) {
          if (small) fetch(small, { priority: "low" }).then((answer) => answer.blob()).catch(() => {});
        }
      }, 200);
    };
    if (document.readyState === "complete") early();
    else window.addEventListener("load", early, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", early);
    };
  }, [shots]);

  /** Where the panel hangs, told from where the large picture lies. */
  const away = () => {
    if (reduced || !source.current || !picture.current) return { opacity: 0 };
    const from = source.current.getBoundingClientRect();
    const to = picture.current.getBoundingClientRect();
    return {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: from.width / to.width,
      rotationX: -7,
    };
  };

  const open = (button: HTMLButtonElement, shot: ShotFile) => {
    source.current = button;
    leaving.current = false;
    setShown(shot);
    lockScroll();
    dialog.current?.showModal();
    // The next frame has the right picture, at its right size.
    requestAnimationFrame(() => {
      if (!dialog.current?.open) return;
      stage.open = button;
      gsap.fromTo(dialog.current, { "--dim": 0 }, { "--dim": 1, duration: 0.4 });
      gsap.fromTo(
        picture.current,
        { ...away(), transformPerspective: 1400 },
        { x: 0, y: 0, scale: 1, rotationX: 0, opacity: 1, duration: reduced ? 0.2 : 0.65, ease: "power3.out" }
      );
    });
  };

  const close = () => {
    if (leaving.current) return;
    leaving.current = true;
    gsap.to(dialog.current, { "--dim": 0, duration: 0.35 });
    gsap.to(picture.current, {
      ...away(),
      duration: reduced ? 0.15 : 0.4,
      ease: "power2.inOut",
      overwrite: true,
      onComplete: () => dialog.current?.close(),
    });
  };

  // Also runs when the browser closes it without asking.
  const closed = () => {
    gsap.killTweensOf([dialog.current, picture.current]);
    gsap.set(picture.current, { clearProps: "all" });
    stage.open = null;
    unlockScroll();
  };

  return (
    <>
      {shots.map((shot) => (
        <button
          key={shot.large}
          type="button"
          className={styles.panel}
          data-panel
          data-large={shot.large}
          data-small={shot.small}
          onClick={(event) => open(event.currentTarget, shot)}
        >
          <span className="visually-hidden">{copy.projects.enlarge}: </span>
          <img
            src={shot.large}
            srcSet={shot.small && `${shot.small} 800w, ${shot.large} 1600w`}
            sizes="(min-width: 1024px) 50vw, 92vw"
            alt={shot.alt}
            width={1600}
            height={1000}
            loading="lazy"
            decoding="async"
          />
        </button>
      ))}
      <dialog
        ref={dialog}
        className={styles.forward}
        aria-label={shown.alt}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={closed}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <img ref={picture} src={shown.large} alt={shown.alt} width={1600} height={1000} loading="lazy" />
        <button type="button" className={styles.close} onClick={close}>
          {copy.projects.close}
        </button>
      </dialog>
    </>
  );
}
