export type ProjectId = "expense-tracker" | "decision-app" | "task-manager" | "django-blog";

export interface Project {
  id: ProjectId;
  name: string;
  date?: string;
  summary: string;
  facts: readonly string[];
  stack: readonly string[];
  /** Leave undefined until there is a real URL. The link is hidden while it is empty. */
  repo?: string;
  live?: string;
}

export const projects: Record<ProjectId, Project> = {
  "expense-tracker": {
    id: "expense-tracker",
    name: "Expense Tracker",
    date: "June 2026",
    summary:
      "A full-stack personal finance app covering transactions, budgets, savings goals, bills, reports and analytics.",
    facts: [
      "Authenticated REST API with 9 resource endpoints, with personal records limited to their owner",
      "Budget alerts at a threshold the user sets, and recurring bills that schedule their next due date",
      "CSV import and export, PDF statements, and a dashboard with monthly and weekly charts",
      "App and PostgreSQL containerized with Docker Compose, with 10 automated tests",
    ],
    stack: ["Python", "Django", "Django REST Framework", "PostgreSQL", "Docker", "Bootstrap", "Chart.js"],
    repo: "https://github.com/AmitSingh045/Expense-tracker",
    live: undefined,
  },
  "decision-app": {
    id: "decision-app",
    name: "Decision App",
    date: "March 2026",
    summary: "Scores a task from 5 questions, then recommends doing, delaying or skipping it.",
    facts: [
      "Weighted task comparison based on urgency, impact, effort and deadline",
      "Dashboard with 7-day charts and streaks",
      "Searchable history with filters and CSV export",
      "User accounts with login-protected views, and 13 automated tests",
    ],
    stack: ["Python", "Django", "PostgreSQL", "SQLite", "Tailwind CSS", "Chart.js"],
    repo: "https://github.com/AmitSingh045/Decision-App",
    live: undefined,
  },
  "task-manager": {
    id: "task-manager",
    name: "Task Manager",
    date: "March 2026",
    summary: "A task app to create, edit and organize tasks by category, priority and due date.",
    facts: [
      "Search, with filters by status, priority and category",
      "Sorting and pagination",
      "CSV export",
    ],
    stack: ["Python", "Django", "SQLite", "HTML", "CSS"],
    repo: "https://github.com/AmitSingh045/Django-task-manager",
    live: undefined,
  },
  "django-blog": {
    id: "django-blog",
    name: "Django Blog",
    summary: "A responsive blog platform that takes a post from first draft to published page.",
    facts: ["Create, edit and publish posts", "Backed by Django models and views", "Responsive layout"],
    stack: ["Python", "Django", "HTML", "CSS", "JavaScript"],
    repo: undefined,
    live: undefined,
  },
};

export type Priority = "High" | "Medium" | "Low";

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  /** ISO date. Only the day and month are shown. */
  due: string;
  done: boolean;
}

export const sampleTasks: readonly Task[] = [
  { id: "t1", title: "Write the Task model", priority: "High", due: "2027-02-03", done: true },
  { id: "t2", title: "Add search to the task list", priority: "High", due: "2027-02-08", done: false },
  { id: "t3", title: "Revise linear algebra notes", priority: "Medium", due: "2027-02-10", done: false },
  { id: "t4", title: "Check the layout on a phone", priority: "Medium", due: "2027-02-12", done: false },
  { id: "t5", title: "Return library books", priority: "Low", due: "2027-02-15", done: false },
  { id: "t6", title: "Test the due date form", priority: "High", due: "2027-02-17", done: false },
  { id: "t7", title: "Tidy the README", priority: "Low", due: "2027-02-21", done: false },
  { id: "t8", title: "Plan the next feature", priority: "Medium", due: "2027-02-26", done: false },
];

export interface Post {
  id: string;
  title: string;
  body: string;
  status: "Draft" | "Published";
}

export const samplePosts: readonly Post[] = [
  {
    id: "p1",
    title: "What a Django model does",
    body: "A model is a Python class that describes one table.\n\nEach attribute becomes a column, and each object you save becomes a row.",
    status: "Draft",
  },
];
