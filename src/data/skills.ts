import { projects, type ProjectSlug } from "./projects";

export const focusSkill = "Java";

export interface SkillGroup {
  name: string;
  items: readonly string[];
}

export const skillGroups: readonly SkillGroup[] = [
  { name: "Languages", items: ["Python", "JavaScript", "C", "HTML", "CSS"] },
  {
    name: "Frameworks and libraries",
    items: ["Django", "Django REST Framework", "Bootstrap", "Tailwind CSS", "Chart.js", "Pandas"],
  },
  {
    name: "Data and tools",
    items: ["PostgreSQL", "SQLite", "Git", "GitHub", "Docker", "Docker Compose", "VS Code"],
  },
  {
    name: "Concepts",
    items: ["Data structures and algorithms", "Object-oriented programming", "REST APIs", "MVC"],
  },
];

/** Used in a project, but not part of the stack its page lists. */
const alsoUsed: Partial<Record<string, readonly ProjectSlug[]>> = {
  "REST APIs": ["expense-tracker"],
  "Docker Compose": ["expense-tracker"],
  Pandas: ["expense-tracker"],
};

/** What there is to say about the skills no project shows. */
const notes: Partial<Record<string, string>> = {
  Java: "Java is my current focus, for backend development.",
  "Data structures and algorithms": "Data structures and algorithms: coursework.",
  "Object-oriented programming": "Object-oriented programming: coursework.",
  "VS Code": "VS Code is the editor I use.",
};

/** The projects a skill was used in. */
export function usedIn(skill: string) {
  const versioned = skill === "Git" || skill === "GitHub";
  return projects.filter(
    ({ slug, stack, repo }) => stack.includes(skill) || alsoUsed[skill]?.includes(slug) || (versioned && repo)
  );
}

export function whereUsed(skill: string): string {
  const names = usedIn(skill).map(({ name }) => name);
  if (names.length === 0) return notes[skill] ?? `${skill}: learning.`;
  const last = names.pop();
  return `${skill}: used in ${names.length ? `${names.join(", ")} and ` : ""}${last}.`;
}

/** A place on the web: how far out, from 0 to 1, and on which of its spokes. */
export interface Crossing {
  skill: string;
  ring: number;
  spoke: number;
}

/** Skills that belong together sit next to each other. */
export const crossings: readonly Crossing[] = [
  { skill: "Object-oriented programming", ring: 2, spoke: 18 },
  { skill: "MVC", ring: 2, spoke: 22 },
  { skill: "JavaScript", ring: 2, spoke: 2 },
  { skill: "REST APIs", ring: 2, spoke: 6 },
  { skill: "Django", ring: 2, spoke: 10 },
  { skill: "Python", ring: 2, spoke: 14 },
  { skill: "Data structures and algorithms", ring: 4, spoke: 19 },
  { skill: "Git", ring: 4, spoke: 22 },
  { skill: "Chart.js", ring: 4, spoke: 1 },
  { skill: "CSS", ring: 4, spoke: 4 },
  { skill: "Django REST Framework", ring: 4, spoke: 7 },
  { skill: "PostgreSQL", ring: 4, spoke: 10 },
  { skill: "Pandas", ring: 4, spoke: 13 },
  { skill: "C", ring: 4, spoke: 16 },
  { skill: "Docker", ring: 6, spoke: 20 },
  { skill: "GitHub", ring: 6, spoke: 23 },
  { skill: "Tailwind CSS", ring: 6, spoke: 2 },
  { skill: "Bootstrap", ring: 6, spoke: 5 },
  { skill: "HTML", ring: 6, spoke: 8 },
  { skill: "SQLite", ring: 6, spoke: 11 },
  { skill: "VS Code", ring: 6, spoke: 14 },
  { skill: "Docker Compose", ring: 6, spoke: 17 },
];

/** True of the skills themselves: one is built on, or made for, the other. */
export const relations: readonly (readonly [string, string])[] = [
  ["Java", "Object-oriented programming"],
  ["Python", "Django"],
  ["Python", "Pandas"],
  ["Django", "Django REST Framework"],
  ["REST APIs", "Django REST Framework"],
  ["JavaScript", "Chart.js"],
  ["CSS", "Tailwind CSS"],
  ["CSS", "Bootstrap"],
  ["CSS", "HTML"],
  ["Git", "GitHub"],
  ["Docker", "Docker Compose"],
];
