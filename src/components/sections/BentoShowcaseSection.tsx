"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Code2,
  Database,
  GraduationCap,
  Layers,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import styles from "./BentoShowcaseSection.module.scss";

gsap.registerPlugin(ScrollTrigger);

interface ProjectItem {
  index: string;
  title: string;
  tag: string;
  stack: string[];
  highlights: string[];
  accent: string;
  icon: React.ReactNode;
}

const FEATURED_PROJECTS: ProjectItem[] = [
  {
    index: "01",
    title: "Django Blog Web Application",
    tag: "/FULL_STACK // MVC_ARCHITECTURE",
    stack: ["Python", "Django", "JavaScript", "HTML/CSS", "MVC"],
    highlights: [
      "Dynamic blog platform built with Python and Django featuring complete CRUD workflows (create, edit, publish).",
      "Engineered relational database models, structured backend views, and responsive frontend templates for scalable content management.",
    ],
    accent: "#5E43F3",
    icon: <Database size={18} />,
  },
  {
    index: "02",
    title: "Task Manager Web App",
    tag: "/PRODUCTIVITY_SYSTEM // CRUD",
    stack: ["Python", "Django", "JavaScript", "HTML/CSS", "Git & GitHub"],
    highlights: [
      "Full-featured task management application with complete CRUD operations, task priority levels, real-time search, multi-criteria filtering, and due-date tracking.",
      "Responsive cross-device UI managed via structured Git & GitHub version control workflows.",
    ],
    accent: "#00E5FF",
    icon: <Layers size={18} />,
  },
];

const LANGUAGE_SKILLS = [
  { name: "Python", level: "Advanced", pct: 88, color: "#00E5FF" },
  { name: "Django", level: "Proficient", pct: 78, color: "#5E43F3" },
  { name: "HTML/CSS", level: "Proficient", pct: 76, color: "#10B981" },
  { name: "Java", level: "Intermediate", pct: 68, color: "#5E43F3" },
  { name: "JavaScript", level: "Intermediate", pct: 65, color: "#00E5FF" },
  { name: "C", level: "Basic", pct: 45, color: "#8A8F9E" },
];

const CORE_CONCEPTS = [
  "Data Structures & Algorithms",
  "Object-Oriented Programming (OOP)",
  "Backend Development",
  "MVC Architecture",
  "Problem Solving",
];

const TOOLS_PLATFORMS = [
  "Git & GitHub",
  "VS Code",
  "Microsoft Excel",
  "Microsoft PowerPoint",
];

const COURSEWORK = [
  "Data Structures & Algorithms",
  "OOP",
  "Linear Algebra",
  "Database Fundamentals",
  "Web Development",
];

const SOFT_SKILLS = [
  "Analytical Problem Solving",
  "Communication",
  "Teamwork",
  "Adaptability",
  "Time Management",
];

function TiltSpotlightCard({
  children,
  variantClass,
  cursor = "DRAG",
}: {
  children: React.ReactNode;
  variantClass: string;
  cursor?: string;
}) {
  const cardRef = useRef<HTMLElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 240, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 240, damping: 24, mass: 0.5 });

  const rotateX = useTransform(smoothY, [0, 1], [5, -5]);
  const rotateY = useTransform(smoothX, [0, 1], [-5, 5]);
  const tiltTransform = useMotionTemplate`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    el.style.setProperty("--mouse-x", `${x}px`);
    el.style.setProperty("--mouse-y", `${y}px`);

    mouseX.set(x / Math.max(rect.width, 1));
    mouseY.set(y / Math.max(rect.height, 1));
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.article
      ref={cardRef}
      className={[styles.card, variantClass].join(" ")}
      style={{ transform: tiltTransform }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-cursor={cursor}
    >
      <div className={styles.cardInner}>{children}</div>
    </motion.article>
  );
}

export default function BentoShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const getScrollDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 96);

      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(getScrollDistance(), 650)}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="showcase" ref={sectionRef} className={styles.section}>
      <div className={styles.headerContainer}>
        <div className={styles.headerTop}>
          <span className={styles.kicker}>
            /FEATURED_PROJECTS // SKILLS_MATRIX
          </span>
          <div className={styles.progressWrap}>
            <span className={styles.progressLabel}>HORIZONTAL TRACK</span>
            <div className={styles.progressTrack}>
              <div ref={progressBarRef} className={styles.progressFill} />
            </div>
          </div>
        </div>

        <h2 className={styles.heading}>
          Featured Projects <span>&amp; Skills Matrix.</span>
        </h2>
      </div>

      <div className={styles.viewport}>
        <div ref={trackRef} className={styles.track}>
          {/* Cards 01 & 02: Wide Featured Project Cards */}
          {FEATURED_PROJECTS.map((project) => (
            <TiltSpotlightCard key={project.index} variantClass={styles.cardWide}>
              <div className={styles.cardTop}>
                <div className={styles.cardMeta}>
                  <span className={styles.cardIndex}>{project.index}</span>
                  <span className={styles.cardTag}>{project.tag}</span>
                </div>
                <span
                  className={styles.cardIcon}
                  style={{
                    color: project.accent,
                    borderColor: `${project.accent}44`,
                  }}
                >
                  {project.icon}
                </span>
              </div>

              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{project.title}</h3>
                <ul className={styles.bulletList}>
                  {project.highlights.map((bullet) => (
                    <li key={bullet} className={styles.bulletItem}>
                      <CheckCircle2
                        size={14}
                        className={styles.bulletIcon}
                        style={{ color: project.accent }}
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.projectFooter}>
                <div className={styles.stackRow}>
                  {project.stack.map((tech) => (
                    <span key={tech} className={styles.stackPill}>
                      {tech}
                    </span>
                  ))}
                </div>

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.cardLink}
                  data-cursor="VIEW"
                  data-magnetic
                >
                  <span>VIEW ON GITHUB ({PROFILE.githubHandle})</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </TiltSpotlightCard>
          ))}

          {/* Card 03: Technical Proficiency Matrix */}
          <TiltSpotlightCard variantClass={styles.cardMatrix}>
            <div className={styles.cardTop}>
              <div className={styles.cardMeta}>
                <span className={styles.cardIndex}>03</span>
                <span className={styles.cardTag}>/TECHNICAL_ARSENAL</span>
              </div>
              <span
                className={styles.cardIcon}
                style={{ color: "#10B981", borderColor: "rgba(16,185,129,0.3)" }}
              >
                <Code2 size={18} />
              </span>
            </div>

            <div className={styles.matrixContent}>
              <h3 className={styles.cardTitle}>
                Languages, Tools &amp; Core Concepts
              </h3>

              <div className={styles.subBlock}>
                <span className={styles.subLabel}>LANGUAGES &amp; FRAMEWORKS</span>
                <div className={styles.skillBarsGrid}>
                  {LANGUAGE_SKILLS.map((skill) => (
                    <div key={skill.name} className={styles.skillRow}>
                      <div className={styles.skillHeader}>
                        <span className={styles.skillName}>{skill.name}</span>
                        <span className={styles.skillLevel}>{skill.level}</span>
                      </div>
                      <div className={styles.skillTrack}>
                        <div
                          className={styles.skillFill}
                          style={{
                            width: `${skill.pct}%`,
                            background: skill.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.subBlock}>
                <span className={styles.subLabel}>CORE CONCEPTS</span>
                <div className={styles.stackRow}>
                  {CORE_CONCEPTS.map((concept) => (
                    <span key={concept} className={styles.stackPill}>
                      {concept}
                    </span>
                  ))}
                </div>
              </div>

              <div className={styles.subBlock}>
                <span className={styles.subLabel}>TOOLS &amp; PLATFORMS</span>
                <div className={styles.stackRow}>
                  {TOOLS_PLATFORMS.map((tool) => (
                    <span key={tool} className={styles.toolPill}>
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </TiltSpotlightCard>

          {/* Card 04: Education & Achievements */}
          <TiltSpotlightCard variantClass={styles.cardMatrix}>
            <div className={styles.cardTop}>
              <div className={styles.cardMeta}>
                <span className={styles.cardIndex}>04</span>
                <span className={styles.cardTag}>/ACADEMICS // ITER_SOA</span>
              </div>
              <span
                className={styles.cardIcon}
                style={{ color: "#5E43F3", borderColor: "rgba(94,67,243,0.38)" }}
              >
                <GraduationCap size={18} />
              </span>
            </div>

            <div className={styles.matrixContent}>
              <div className={styles.eduHeaderRow}>
                <div>
                  <h3 className={styles.cardTitle}>
                    Education &amp; Achievements
                  </h3>
                  <p className={styles.eduDegree}>
                    B.Tech in Computer Science &amp; Engineering
                  </p>
                  <p className={styles.eduSchool}>
                    SOA University – ITER, Bhubaneswar, India · Expected: 2028
                  </p>
                </div>
                <div className={styles.cgpaBadge}>
                  <span className={styles.cgpaNum}>8.2 / 10</span>
                  <span className={styles.cgpaLabel}>CGPA</span>
                </div>
              </div>

              <div className={styles.subBlock}>
                <span className={styles.subLabel}>RELEVANT COURSEWORK</span>
                <div className={styles.stackRow}>
                  {COURSEWORK.map((course) => (
                    <span key={course} className={styles.stackPill}>
                      {course}
                    </span>
                  ))}
                </div>
              </div>

              <div className={styles.milestoneBox}>
                <Award size={15} className={styles.milestoneIcon} />
                <p className={styles.milestoneText}>
                  <strong>Key Milestones:</strong> Deployed full-stack Django
                  applications; active competitive programming &amp; DSA
                  practitioner.
                </p>
              </div>

              <div className={styles.subBlock}>
                <span className={styles.subLabel}>SOFT SKILLS</span>
                <div className={styles.stackRow}>
                  {SOFT_SKILLS.map((soft) => (
                    <span key={soft} className={styles.toolPill}>
                      {soft}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </TiltSpotlightCard>
        </div>
      </div>
    </section>
  );
}
