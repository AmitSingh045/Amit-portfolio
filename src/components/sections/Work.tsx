import type { ReactNode } from "react";
import { copy } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import Heading from "@/components/ui/Heading";
import BlogEditorDemo from "@/components/demos/BlogEditorDemo";
import TaskManagerDemo from "@/components/demos/TaskManagerDemo";
import styles from "./Work.module.scss";

function Details({ project }: { project: Project }) {
  const links = [
    { label: "Code on GitHub", href: project.repo },
    { label: "Live site", href: project.live },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <>
      <ul className={styles.facts}>
        {project.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <p className={styles.stack}>{project.stack.join(", ")}</p>
      {links.length > 0 && (
        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href}>
                {link.label}
                <span className="visually-hidden">, {project.name}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function DemoPanel({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  return (
    <div className={styles.panel} data-notch={side}>
      <p className={styles.notch}>{copy.work.demoCaption}</p>
      {children}
    </div>
  );
}

export default function Work() {
  const expenses = projects["expense-tracker"];
  const decisions = projects["decision-app"];
  const tasks = projects["task-manager"];
  const blog = projects["django-blog"];

  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      <Heading id="work-title" className={styles.title}>
        {copy.work.title}
      </Heading>

      <article className={styles.expenses} aria-labelledby="expenses-title">
        <Heading as="h3" id="expenses-title" className={styles.nameLarge}>
          {expenses.name}
        </Heading>
        <div className={styles.expensesIntro}>
          <p className={styles.date}>{expenses.date}</p>
          <p className={styles.summary}>{expenses.summary}</p>
        </div>
        <div className={styles.expensesFacts}>
          <Details project={expenses} />
        </div>
      </article>

      <article className={styles.decisions} aria-labelledby="decisions-title">
        <div className={styles.decisionsIntro}>
          <Heading as="h3" id="decisions-title" className={styles.name}>
            {decisions.name}
          </Heading>
          <p className={styles.date}>{decisions.date}</p>
          <p className={styles.summary}>{decisions.summary}</p>
        </div>
        <div className={styles.decisionsFacts}>
          <Details project={decisions} />
        </div>
      </article>

      <article className={styles.tasks} aria-labelledby="tasks-title">
        <div className={styles.tasksCopy}>
          <Heading as="h3" id="tasks-title" className={styles.name}>
            {tasks.name}
          </Heading>
          <p className={styles.date}>{tasks.date}</p>
          <p className={styles.summary}>{tasks.summary}</p>
          <Details project={tasks} />
        </div>
        <div className={styles.tasksDemo}>
          <DemoPanel side="right">
            <TaskManagerDemo />
          </DemoPanel>
        </div>
      </article>

      <article className={styles.blog} aria-labelledby="blog-title">
        <div className={styles.blogHead}>
          <Heading as="h3" id="blog-title" className={styles.nameLarge}>
            {blog.name}
          </Heading>
          <p className={styles.summary}>{blog.summary}</p>
        </div>
        <div className={styles.blogDemo}>
          <DemoPanel side="left">
            <BlogEditorDemo />
          </DemoPanel>
        </div>
        <div className={styles.blogFacts} data-speed="0.9">
          <Details project={blog} />
        </div>
      </article>
    </section>
  );
}
