export interface Skill {
  name: string;
  usedIn?: string;
  /** Slabs of the stack this skill belongs to, counted from the top. */
  slabs: readonly number[];
}

export const skills: readonly Skill[] = [
  { name: "Java", usedIn: "Current focus", slabs: [] },
  { name: "Python", usedIn: "All four projects", slabs: [1] },
  { name: "Django", usedIn: "All four projects", slabs: [2] },
  { name: "HTML and CSS", usedIn: "Task Manager, Blog", slabs: [0] },
  { name: "JavaScript", usedIn: "Django Blog", slabs: [0] },
  { name: "C", slabs: [] },
];

export const frameworks: readonly string[] = [
  "Django",
  "Django REST Framework",
  "Bootstrap",
  "Tailwind CSS",
  "Chart.js",
  "Pandas",
];

export const databases: readonly string[] = ["PostgreSQL", "SQLite", "Django ORM"];

export const tools: readonly string[] = ["Git", "GitHub", "Docker", "Docker Compose", "Gunicorn", "VS Code"];

export const concepts: readonly string[] = [
  "Data Structures and Algorithms",
  "Object-Oriented Programming",
  "MVC Architecture",
  "REST APIs",
  "CRUD",
  "Unit Testing",
];
