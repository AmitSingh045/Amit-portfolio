import { existsSync } from "node:fs";
import { join } from "node:path";
import { copy } from "@/data/profile";
import { projects, type Shot } from "@/data/projects";
import ProjectArt from "@/components/art/ProjectArt";
import TearLink from "@/components/project/TearLink";
import styles from "./Projects.module.scss";
import Shots, { type ShotFile } from "./Shots";

const hasImage = (name: string) => existsSync(join(process.cwd(), "public", "images", `${name}.webp`));

/** Only pictures that are in the folder. */
const inFolder = (shots: readonly Shot[]) =>
  shots
    .filter((shot) => hasImage(shot.file))
    .map<ShotFile>((shot) => ({
      alt: shot.alt,
      large: `/images/${shot.file}.webp`,
      small: hasImage(`${shot.file}-small`) ? `/images/${shot.file}-small.webp` : undefined,
    }));

/** Real screens first, then the recreation. Without either, the artwork stands in. */
const pictures = projects.map(({ shots, recreation }) => {
  const real = inFolder(shots);
  if (real.length > 0 || !recreation) return { files: real, recreated: false };
  const files = inFolder([recreation]);
  return { files, recreated: files.length > 0 };
});

export default function Projects() {
  return (
    <section id="projects" className={styles.projects} aria-labelledby="projects-title" data-route>
      <div className={styles.intro}>
        <h2 id="projects-title" className={styles.title}>
          {copy.projects.title}
        </h2>
        <p className={styles.note}>{copy.projects.note}</p>
      </div>
      {projects.map((project, i) => (
        <article
          key={project.slug}
          className={styles.stop}
          data-stop
          data-slug={project.slug}
          aria-labelledby={project.slug}
        >
          <div className={styles.hold} data-hold>
            <div className={styles.boards} data-count={pictures[i].files.length}>
              {pictures[i].files.length > 0 ? (
                <Shots shots={pictures[i].files} />
              ) : (
                <div className={styles.panel} data-panel>
                  <ProjectArt slug={project.slug} className={styles.art} />
                </div>
              )}
            </div>
            <div className={styles.words} data-words>
              <h3 id={project.slug} className={styles.name}>
                {project.name}
              </h3>
              {project.date && <p className={styles.date}>{project.date}</p>}
              <p className={styles.summary}>{project.summary}</p>
              {project.facts.length > 0 && (
                <ul className={styles.facts}>
                  {project.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
              )}
              <p className={styles.stack}>{project.stack.join(", ")}</p>
              {pictures[i].recreated && <p className={styles.stack}>{copy.projects.recreation}</p>}
              <div className={styles.actions}>
              <TearLink slug={project.slug} className={styles.enter}>
                {copy.projects.enter}
                <span className="visually-hidden">, {project.name}</span>
              </TearLink>
              {project.repo && (
                <a className={styles.code} href={project.repo}>
                  {copy.projects.code}
                  <span className="visually-hidden">, {project.name}</span>
                </a>
              )}
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
