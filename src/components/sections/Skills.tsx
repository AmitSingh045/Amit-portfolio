import { copy } from "@/data/profile";
import { focusSkill, skillGroups } from "@/data/skills";
import BabySpider from "@/components/ui/BabySpider";
import SkillWeb from "./SkillWeb";
import styles from "./Skills.module.scss";

export default function Skills() {
  return (
    <section id="skills" className={styles.skills} aria-labelledby="skills-title">
      <div className={styles.inner}>
        <h2 id="skills-title" className={styles.title}>
          {copy.skills.title}
        </h2>
        <SkillWeb />
        <div className={styles.list}>
          <BabySpider place="skills" className={styles.baby} />
          <dl className={styles.groups}>
            {skillGroups.map((group, i) => (
              <div key={group.name}>
                <dt>{group.name}</dt>
                <dd>
                  <ul>
                    {(i === 0 ? [focusSkill, ...group.items] : group.items).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
