import { copy } from "@/data/profile";
import { projects } from "@/data/projects";
import ProjectArt from "@/components/art/ProjectArt";
import styles from "./Projects.module.scss";

export default function Projects() {
  return (
    <section id="projects" className={styles.projects} aria-labelledby="projects-title">
      <h2 id="projects-title" className={styles.title}>
        {copy.projects.title}
      </h2>
      {projects.map((project) => (
        <article key={project.slug} className={styles.project} data-slug={project.slug} aria-labelledby={project.slug}>
          <div className={styles.board}>
            <ProjectArt slug={project.slug} className={styles.art} />
          </div>
          <div className={styles.words}>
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
            {project.repo && (
              <a className={styles.code} href={project.repo}>
                {copy.projects.code}
                <span className="visually-hidden">, {project.name}</span>
              </a>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
