export type ProjectSlug = "expense-tracker" | "decision-app" | "task-manager" | "django-blog";

export interface Project {
  slug: ProjectSlug;
  name: string;
  date?: string;
  summary: string;
  facts: readonly string[];
  stack: readonly string[];
  /** Left out when there is no public repo. The link is then not shown. */
  repo?: string;
}

export const projects: readonly Project[] = [
  {
    slug: "expense-tracker",
    name: "Expense Tracker",
    date: "June 2026",
    summary: "A personal finance system for transactions, budgets, savings goals, bills, reports and analytics.",
    facts: [
      "Authenticated REST API with 9 resource endpoints",
      "Budget alerts at a threshold the user sets, and recurring bills",
      "CSV import and export, and PDF statements",
      "10 automated tests",
    ],
    stack: ["Python", "Django", "Django REST Framework", "PostgreSQL", "Docker", "Bootstrap", "Chart.js"],
    repo: "https://github.com/AmitSingh045/Expense-tracker",
  },
  {
    slug: "decision-app",
    name: "Decision App",
    date: "March 2026",
    summary: "Scores a task from 5 questions and recommends doing, delaying or skipping it.",
    facts: [
      "Compares two tasks by urgency, impact, effort and deadline",
      "7-day charts and streaks",
      "Searchable history and CSV export",
      "13 automated tests",
    ],
    stack: ["Python", "Django", "Tailwind CSS", "Chart.js"],
    repo: "https://github.com/AmitSingh045/Decision-App",
  },
  {
    slug: "task-manager",
    name: "Django Task Manager",
    date: "March 2026",
    summary: "Keeps tasks in order by category, priority and due date.",
    facts: ["Search, filters and sorting", "Pagination", "CSV export"],
    stack: ["Python", "Django", "SQLite", "HTML", "CSS"],
    repo: "https://github.com/AmitSingh045/Django-task-manager",
  },
  {
    slug: "django-blog",
    name: "Django Blog",
    summary: "Create, edit and publish posts.",
    facts: [],
    stack: ["Python", "Django", "HTML", "CSS", "JavaScript"],
  },
];
