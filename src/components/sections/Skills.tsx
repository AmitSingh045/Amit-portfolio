import { copy, profile } from "@/data/profile";
import { concepts, databases, frameworks, skills, tools } from "@/data/skills";
import Heading from "@/components/ui/Heading";
import SkillList from "./SkillList";
import styles from "./Skills.module.scss";

export default function Skills() {
  const lines = [
    { label: copy.skills.frameworks, items: frameworks },
    { label: copy.skills.databases, items: databases },
    { label: copy.skills.tools, items: tools },
    { label: copy.skills.concepts, items: concepts },
    { label: copy.skills.coursework, items: profile.coursework },
    { label: copy.skills.interests, items: profile.interests },
  ];

  return (
    <section id="skills" className={styles.skills} aria-labelledby="skills-title">
      <Heading id="skills-title" className={styles.title}>
        {copy.skills.title}
      </Heading>
      <SkillList skills={skills} />
      <dl className={styles.lines}>
        {lines.map((line) => (
          <div key={line.label}>
            <dt>{line.label}</dt>
            <dd>{line.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
