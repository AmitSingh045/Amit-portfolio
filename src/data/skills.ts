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
