import { copy, profile } from "@/data/profile";
import Skyline from "@/components/art/Skyline";
import WebArt from "@/components/art/WebArt";
import Button from "@/components/ui/Button";
import styles from "./Hero.module.scss";

export default function Hero() {
  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.scene}>
        <WebArt className={styles.web} seed={21} spokes={19} rings={13} packets={5} reach={3} />
        <Skyline className={styles.city} />
      </div>
      <div className={styles.content}>
        <h1 id="hero-title" className={styles.name}>
          {profile.nameLines.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h1>
        <p className={styles.role}>{profile.role}</p>
        <p className={styles.intro}>{profile.intro}</p>
        <div className={styles.actions}>
          <Button href="#projects">{copy.hero.primary}</Button>
          <Button href={profile.cv} variant="quiet" download>
            {copy.hero.secondary}
          </Button>
        </div>
      </div>
    </section>
  );
}
