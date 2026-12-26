import { about, profile } from "@/data/profile";
import styles from "./About.module.scss";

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
      <ul className={styles.facts}>
        {about.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </section>
  );
}
