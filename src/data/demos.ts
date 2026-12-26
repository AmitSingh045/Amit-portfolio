/** Everything the four recreations say, and the made-up data they start with. */

export type Priority = "High" | "Medium" | "Low";

export const demoCaption = "Interactive recreation with sample data";

export const expenseDemo = {
  budget: 500,
  threshold: 80,
  expenses: [
    { id: "a", label: "Bus pass", amount: 60 },
    { id: "b", label: "Notebooks", amount: 45 },
    { id: "c", label: "Groceries", amount: 120 },
  ],
  copy: {
    label: "What was it for?",
    amount: "Amount",
    add: "Add expense",
    threshold: "Warn me at",
    spent: "spent of",
    left: "left",
    over: "over budget",
    list: "Expenses",
    unnamed: "Expense",
    remove: "Remove",
    alert: "You have reached {share}% of this budget.",
    calm: "You are under your limit of {share}%.",
    amountError: "Enter an amount above 0.",
  },
} as const;

export const decisionDemo = {
  task: "Clean up my notes",
  questions: [
    "Does this directly impact my biggest goals?",
    "Will finishing this reduce my stress or anxiety?",
    "Is this the absolute best use of my time right now?",
    "Do I have everything I need to start this immediately?",
    "Will my future self thank me for doing this today?",
  ],
  results: [
    { key: "do", label: "Do it", rule: "4 or 5 yes" },
    { key: "delay", label: "Delay", rule: "2 or 3 yes" },
    { key: "skip", label: "Skip", rule: "0 or 1 yes" },
  ],
  copy: {
    task: "What are you deciding on?",
    yes: "Yes",
    no: "No",
    waiting: "{count} of 5 answered",
    result: "{yes} of 5 yes.",
    again: "Start again",
  },
} as const;

export const taskDemo = {
  priorities: ["High", "Medium", "Low"] as readonly Priority[],
  tasks: [
    { id: "a", title: "Return library books", priority: "Medium", done: false },
    { id: "b", title: "Prepare slides for the seminar", priority: "High", done: false },
    { id: "c", title: "Water the plants", priority: "Low", done: true },
    { id: "d", title: "Submit the lab report", priority: "High", done: false },
    { id: "e", title: "Fix the bicycle light", priority: "Low", done: false },
    { id: "f", title: "Plan the group project", priority: "Medium", done: false },
  ] as readonly { id: string; title: string; priority: Priority; done: boolean }[],
  copy: {
    search: "Search tasks",
    filter: "Filter by priority",
    all: "All",
    priority: "Priority",
    empty: "No tasks match.",
    clear: "Clear the filters",
    count: "{open} open, {done} done",
  },
} as const;

export const blogDemo = {
  title: "Notes from a rainy evening",
  line: "The street outside turned into a mirror, so I stayed in and wrote.",
  copy: {
    title: "Title",
    line: "First line",
    publish: "Publish",
    again: "Write another",
    empty: "Your post appears here.",
    error: "Add a title before you publish.",
    published: "Published: {title}",
  },
} as const;

/** Puts values into a sentence. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
