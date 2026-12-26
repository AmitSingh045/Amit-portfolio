import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectArt from "@/components/art/ProjectArt";
import Arrival from "@/components/project/Arrival";
import Demo from "@/components/project/Demo";
import TearLink from "@/components/project/TearLink";
import Motion from "@/components/ui/Motion";
import MotionProvider from "@/components/ui/MotionProvider";
import Nav from "@/components/ui/Nav";
import { demoCaption } from "@/data/demos";
import { copy, profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/site";
import styles from "./page.module.scss";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  const title = `${project.name}, by ${profile.name}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: "article", url: `/projects/${slug}`, title, description: project.summary },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const previous = projects[(index + projects.length - 1) % projects.length];

  const data = {
    "@context": "https://schema.org",
    "@type": project.repo ? "SoftwareSourceCode" : "CreativeWork",
    name: project.name,
    description: project.summary,
    url: `${siteUrl}/projects/${slug}`,
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    keywords: project.stack.join(", "),
    ...(project.repo && { codeRepository: project.repo, programmingLanguage: "Python" }),
  };

  return (
    <MotionProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <Nav />
      <main id="main" tabIndex={-1} className={styles.page} data-look={project.slug}>
        <Arrival slug={project.slug} />
        <div className={styles.art}>
          <ProjectArt slug={project.slug} />
        </div>

        <header className={styles.head}>
          <TearLink slug={project.slug} back className={styles.back}>
            {copy.projects.back}
          </TearLink>
          <h1 className={styles.name}>{project.name}</h1>
          <p className={styles.summary}>{project.summary}</p>
        </header>

        <section className={styles.demo} aria-labelledby="demo-title">
          <h2 id="demo-title" className={styles.try}>
            {copy.projects.demo}
          </h2>
          <Demo slug={project.slug} />
          <p className={styles.caption}>{demoCaption}</p>
        </section>

        <div className={styles.facts}>
          {project.facts.length > 0 && (
            <ul>
              {project.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          )}
          <p className={styles.stack}>{project.stack.join(", ")}</p>
          {project.repo && (
            <a href={project.repo} className={styles.code}>
              {copy.projects.code}
              <span className="visually-hidden">, {project.name}</span>
            </a>
          )}
        </div>

        <nav className={styles.more} aria-label={copy.projects.more}>
          <TearLink slug={previous.slug}>
            <span>{copy.projects.previous}</span>
            <strong>{previous.name}</strong>
          </TearLink>
          <TearLink slug={next.slug}>
            <span>{copy.projects.next}</span>
            <strong>{next.name}</strong>
          </TearLink>
        </nav>
      </main>
      <Motion />
    </MotionProvider>
  );
}
