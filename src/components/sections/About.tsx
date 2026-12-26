import { existsSync } from "node:fs";
import { join } from "node:path";
import PortraitArt from "@/components/art/PortraitArt";
import BabySpider from "@/components/ui/BabySpider";
import { about, profile } from "@/data/profile";
import styles from "./About.module.scss";
import Facts from "./Facts";

const { portrait } = about;
/** The drawn plate stands in until the photo is in the folder. */
const hasPhoto = existsSync(join(process.cwd(), "public", "images", portrait.file));

export default function About() {
  return (
    <section id="about" className={styles.about} aria-labelledby="about-title">
      <div className={styles.words}>
        <h2 id="about-title" className={styles.title}>
          {about.title}
        </h2>
        <p className={styles.text}>{about.text}</p>
        <p className={styles.study}>
          {profile.study.degree}
          <br />
          {profile.study.university}
          <br />
          {profile.home}
        </p>
      </div>
      <div className={styles.portrait} data-portrait={portrait.initials}>
        {hasPhoto ? (
          <img src={`/images/${portrait.file}`} alt={portrait.alt} width={800} height={1000} loading="lazy" />
        ) : (
          <PortraitArt initials={portrait.initials} />
        )}
      </div>
      <BabySpider place="about" className={styles.baby} />
      <Facts className={styles.facts} facts={about.facts} />
    </section>
  );
}
