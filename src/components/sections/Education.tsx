import { copy, profile } from "@/data/profile";
import styles from "./Education.module.scss";

export default function Education() {
  const { study, graduation } = profile;

  return (
    <section className={styles.band} aria-labelledby="education-title">
      <div className={styles.inner}>
        <h2 id="education-title" className={styles.title}>
          {copy.education.title}
        </h2>
        <div className={styles.degree}>
          <p className={styles.main}>
            {study.degree}, {study.field}
          </p>
          <p>
            {study.university}, {study.city}
          </p>
        </div>
        <p>
          {copy.education.graduating} {graduation}
        </p>
        <p>
          {copy.education.cgpa} {study.cgpa}
        </p>
      </div>
    </section>
  );
}
