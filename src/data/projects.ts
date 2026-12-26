export type ProjectSlug = "expense-tracker" | "decision-app" | "task-manager" | "django-blog";

/** A real capture of the app with made-up data, from public/images. */
export interface Shot {
  /** Without the extension. A smaller copy may sit next to it as "-small". */
  file: string;
  alt: string;
}

export interface Project {
  slug: ProjectSlug;
  name: string;
  date?: string;
  summary: string;
  facts: readonly string[];
  stack: readonly string[];
  /** Left out when there is no public repo. The link is then not shown. */
  repo?: string;
  shots: readonly Shot[];
  /** Our own demo of the app. Hangs there, and says so, until a real shot is in the folder. */
  recreation?: Shot;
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
    shots: [
      { file: "expense-tracker-1", alt: "Expense Tracker overview with balance, income, expenses and a weekly cash flow chart" },
      { file: "expense-tracker-2", alt: "Expense Tracker transactions in a table, with filters above it" },
      { file: "expense-tracker-3", alt: "Expense Tracker budgets, each with its limit and how much is spent" },
    ],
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
    shots: [
      { file: "decision-app-1", alt: "Decision App form with a task and five yes or no questions" },
      { file: "decision-app-2", alt: "Decision App dashboard counting tasks to do, delay and skip" },
      { file: "decision-app-3", alt: "Decision App history, a searchable list of past decisions" },
    ],
  },
  {
    slug: "task-manager",
    name: "Django Task Manager",
    date: "March 2026",
    summary: "Keeps tasks in order by category, priority and due date.",
    facts: ["Search, filters and sorting", "Pagination", "CSV export"],
    stack: ["Python", "Django", "SQLite", "HTML", "CSS"],
    repo: "https://github.com/AmitSingh045/Django-task-manager",
    shots: [
      { file: "task-manager-1", alt: "Task Manager list of pending tasks with search and filters" },
      { file: "task-manager-2", alt: "Task Manager form for adding a task" },
    ],
  },
  {
    slug: "django-blog",
    name: "Django Blog",
    summary: "Create, edit and publish posts.",
    facts: [],
    stack: ["Python", "Django", "HTML", "CSS", "JavaScript"],
    shots: [
      { file: "blog-1", alt: "Django Blog" },
    ],
    recreation: {
      file: "blog-recreation",
      alt: "Recreation of Django Blog: a form with a title and a first line, next to the published post, Notes from a rainy evening",
    },
  },
];
