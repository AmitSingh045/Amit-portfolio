"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  Binary,
  BrainCircuit,
  Globe,
  Server,
  Terminal,
} from "lucide-react";
import {
  ShaderPalette,
  useShaderTheme,
} from "@/providers/ShaderThemeProvider";
import styles from "./NodeWorkflowSection.module.scss";

gsap.registerPlugin(ScrollTrigger);

interface WorkflowNode {
  id: string;
  step: string;
  tagTitle: string;
  focus: string;
  details: string;
  metric: string;
  ports: { in: string; out: string };
  positionClass: string;
  palette: ShaderPalette;
  icon: React.ReactNode;
}

const WORKFLOW_NODES: WorkflowNode[] = [
  {
    id: "backend-mvc",
    step: "01",
    tagTitle: "01 // BACKEND & MVC",
    focus: "Python (Advanced) & Django (Proficient)",
    details:
      "Designing normalized database models, RESTful views, full CRUD pipelines, and scalable MVC architectures.",
    metric: "MVC · CRUD",
    ports: { in: "REQ_SCHEMA", out: "DJANGO_ORM" },
    positionClass: "nodeOne",
    palette: {
      id: "backend-mvc",
      label: "01 // BACKEND & MVC",
      color1: "#2A1458",
      color2: "#5E43F3",
      color3: "#00E5FF",
    },
    icon: <Server size={16} />,
  },
  {
    id: "algorithms-oop",
    step: "02",
    tagTitle: "02 // ALGORITHMS & OOP",
    focus: "Java (Intermediate), C (Basic) & DSA",
    details:
      "Strong foundations in Data Structures, Algorithms, Object-Oriented Programming, and competitive problem solving.",
    metric: "DSA · OOP",
    ports: { in: "DJANGO_ORM", out: "GRAPH_LOGIC" },
    positionClass: "nodeTwo",
    palette: {
      id: "algorithms-oop",
      label: "02 // ALGORITHMS & OOP",
      color1: "#1D104A",
      color2: "#6F4CFF",
      color3: "#10B981",
    },
    icon: <Binary size={16} />,
  },
  {
    id: "interactive-web",
    step: "03",
    tagTitle: "03 // INTERACTIVE WEB",
    focus: "JavaScript (Intermediate) & HTML/CSS (Proficient)",
    details:
      "Building responsive, cross-device user interfaces with dynamic client-side filtering, search, and clean UI states.",
    metric: "DOM · RESPONSIVE",
    ports: { in: "GRAPH_LOGIC", out: "CLIENT_UI" },
    positionClass: "nodeThree",
    palette: {
      id: "interactive-web",
      label: "03 // INTERACTIVE WEB",
      color1: "#082238",
      color2: "#00E5FF",
      color3: "#5E43F3",
    },
    icon: <Globe size={16} />,
  },
  {
    id: "ai-math",
    step: "04",
    tagTitle: "04 // AI & MATHEMATICS",
    focus: "Linear Algebra, AI & Continuous Learning",
    details:
      "Applying mathematical rigor and analytical thinking toward Artificial Intelligence and modern full-stack software tooling.",
    metric: "AI · LINEAR_ALG",
    ports: { in: "CLIENT_UI", out: "PROD_SCALE" },
    positionClass: "nodeFour",
    palette: {
      id: "ai-math",
      label: "04 // AI & MATHEMATICS",
      color1: "#07261E",
      color2: "#10B981",
      color3: "#00E5FF",
    },
    icon: <BrainCircuit size={16} />,
  },
];

// Cubic Bezier paths in a normalized 1200x520 SVG coordinate space matching the 4-node grid
const BEZIER_EDGES = [
  {
    id: "edge-1-2",
    from: "backend-mvc",
    to: "algorithms-oop",
    d: "M 275 135 C 345 135, 300 365, 355 365",
  },
  {
    id: "edge-2-3",
    from: "algorithms-oop",
    to: "interactive-web",
    d: "M 595 365 C 655 365, 610 135, 665 135",
  },
  {
    id: "edge-3-4",
    from: "interactive-web",
    to: "ai-math",
    d: "M 905 135 C 965 135, 920 365, 970 365",
  },
];

export default function NodeWorkflowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>("backend-mvc");
  const { setPalette, resetPalette } = useShaderTheme();

  const activeNode =
    WORKFLOW_NODES.find((n) => n.id === activeId) ?? WORKFLOW_NODES[0];

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-workflow-reveal]",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activateNode = (node: WorkflowNode) => {
    setActiveId(node.id);
    setPalette(node.palette);
  };

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className={styles.section}
      onMouseLeave={() => resetPalette()}
    >
      <div className={styles.container}>
        <header className={styles.sectionHeader} data-workflow-reveal>
          <div className={styles.kicker}>
            <Terminal size={14} />
            <span>/ENGINEERING_ARCHITECTURE // CORE_FOCUS</span>
          </div>
          <div className={styles.headerRow}>
            <h2 className={styles.heading}>
              Engineering Architecture
              <br />
              <span>&amp; Core Focus.</span>
            </h2>
            <p className={styles.lead}>
              Hover or click any engineering pillar (`01 → 04`) to inspect stack
              depth and shift the live WebGL shader gradient in real time.
            </p>
          </div>
        </header>

        {/* Dot-Grid NodeToy Canvas */}
        <div className={styles.board} data-workflow-reveal>
          <div className={styles.boardTopBar}>
            <div className={styles.boardDots}>
              <span />
              <span />
              <span />
            </div>
            <span className={styles.boardFile}>
              aks_core_pillars.nodegraph — {activeNode.tagTitle}
            </span>
            <div className={styles.boardStatus}>
              <Activity size={13} />
              <span>SHADER_SYNC: {activeNode.palette.label}</span>
            </div>
          </div>

          <div className={styles.canvasArea}>
            {/* SVG Bezier Connections (Desktop) */}
            <svg
              className={styles.edgeSvg}
              viewBox="0 0 1200 520"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#5E43F3" />
                  <stop offset="50%" stopColor="#00E5FF" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>

              {BEZIER_EDGES.map((edge) => {
                const isLit = edge.from === activeId || edge.to === activeId;
                return (
                  <g key={edge.id}>
                    <path
                      d={edge.d}
                      className={styles.edgeBase}
                      fill="none"
                    />
                    <path
                      d={edge.d}
                      className={[
                        styles.edgePulse,
                        isLit ? styles.edgeActive : "",
                      ].join(" ")}
                      stroke="url(#edgeGradient)"
                      fill="none"
                    />
                  </g>
                );
              })}
            </svg>

            {/* 4 Interconnected Glass Node Cards */}
            <div className={styles.nodesGrid}>
              {WORKFLOW_NODES.map((node) => {
                const isActive = node.id === activeId;
                return (
                  <article
                    key={node.id}
                    className={[
                      styles.nodeCard,
                      styles[node.positionClass],
                      isActive ? styles.nodeActive : "",
                    ].join(" ")}
                    data-cursor="NODE"
                    onMouseEnter={() => activateNode(node)}
                    onClick={() => activateNode(node)}
                    tabIndex={0}
                    onFocus={() => activateNode(node)}
                    role="button"
                    aria-pressed={isActive}
                  >
                    <div className={styles.nodeHeader}>
                      <span className={styles.nodeStep}>{node.tagTitle}</span>
                      <span
                        className={styles.nodeIcon}
                        style={{ color: node.palette.color3 }}
                      >
                        {node.icon}
                      </span>
                    </div>

                    <div className={styles.nodeSubtitle}>{node.focus}</div>
                    <p className={styles.nodeDesc}>{node.details}</p>

                    <div className={styles.nodeFooter}>
                      <div className={styles.portsRow}>
                        <div className={styles.portTag}>
                          <span className={styles.portDotIn} />
                          <span>{node.ports.in}</span>
                        </div>
                        <div className={styles.portTag}>
                          <span>{node.ports.out}</span>
                          <span
                            className={styles.portDotOut}
                            style={{ background: node.palette.color3 }}
                          />
                        </div>
                      </div>
                      <div className={styles.metricRow}>
                        <span className={styles.metricTag}>{node.metric}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Live Inspector Bar */}
          <div className={styles.inspectorBar}>
            <div className={styles.inspectorCell}>
              <span className={styles.inspectorKey}>ACTIVE_PILLAR</span>
              <span className={styles.inspectorVal}>{activeNode.tagTitle}</span>
            </div>
            <div className={styles.inspectorCell}>
              <span className={styles.inspectorKey}>CORE_FOCUS</span>
              <span className={styles.inspectorVal}>{activeNode.focus}</span>
            </div>
            <div className={styles.inspectorCell}>
              <span className={styles.inspectorKey}>SIGNAL_OUTPUT</span>
              <span className={styles.inspectorVal}>{activeNode.ports.out}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
