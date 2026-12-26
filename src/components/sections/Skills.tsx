import { copy } from "@/data/profile";
import { focusSkill, skillGroups } from "@/data/skills";
import WebArt from "@/components/art/WebArt";
import styles from "./Skills.module.scss";

export default function Skills() {
  return (
    <section id="skills" className={styles.skills} aria-labelledby="skills-title">
      <div className={styles.inner}>
        <h2 id="skills-title" className={styles.title}>
          {copy.skills.title}
        </h2>
        <div className={styles.focus}>
          <WebArt className={styles.web} seed={3} spokes={16} rings={9} wear={0.12} hub={0.34} reach={1.08} />
          <p className={styles.java}>{focusSkill}</p>
          <p className={styles.note}>{copy.skills.focus}</p>
        </div>
        <dl className={styles.groups}>
          {skillGroups.map((group) => (
            <div key={group.name}>
              <dt>{group.name}</dt>
              <dd>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
