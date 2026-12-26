import type { CSSProperties } from "react";
import { copy, profile } from "@/data/profile";
import Button from "@/components/ui/Button";
import StackFallback from "@/components/canvas/StackFallback";
import styles from "./Hero.module.scss";

export default function Hero() {
  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.grid}>
        <div className={styles.text}>
          <h1 id="hero-title" className={styles.title}>
            {profile.headline.map((line, i) => (
              <span key={line} className={styles.mask}>
                <span className={styles.line} style={{ "--i": i } as CSSProperties}>
                  {line}{" "}
                </span>
              </span>
            ))}
          </h1>
          <p className={styles.intro}>{profile.intro}</p>
          <div className={styles.actions}>
            <Button href="#work" magnetic>
              {copy.hero.primary}
            </Button>
            <a className={styles.email} href={`mailto:${profile.email}`}>
              {copy.hero.secondary}
            </a>
          </div>
        </div>
        <div className={styles.stack} data-stack-anchor="hero">
          <StackFallback light="request" standIn />
        </div>
      </div>
    </section>
  );
}
