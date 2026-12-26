"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { sampleTasks, type Priority, type Task } from "@/data/projects";
import Button from "@/components/ui/Button";
import styles from "./TaskManagerDemo.module.scss";

const PRIORITIES: readonly Priority[] = ["High", "Medium", "Low"];
const FILTERS = ["All", ...PRIORITIES] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SPRING = { type: "spring", stiffness: 420, damping: 38 } as const;

function formatDue(iso: string) {
  if (!iso) return "No date";
  const [, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

export default function TaskManagerDemo() {
  const [tasks, setTasks] = useState<readonly Task[]>(sampleTasks);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [soonestFirst, setSoonestFirst] = useState(true);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [due, setDue] = useState("");
  const [message, setMessage] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tasks
      .filter((task) => (filter === "All" || task.priority === filter) && task.title.toLowerCase().includes(needle))
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        if (!a.due || !b.due) return a.due ? -1 : b.due ? 1 : 0;
        return a.due.localeCompare(b.due) * (soonestFirst ? 1 : -1);
      });
  }, [tasks, query, filter, soonestFirst]);

  const open = tasks.filter((task) => !task.done).length;

  const toggle = (task: Task) => {
    setTasks((all) => all.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)));
    setMessage(`${task.title}: ${task.done ? "open again" : "completed"}.`);
  };

  const clearFilters = () => {
    setQuery("");
    setFilter("All");
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    const name = title.trim();
    if (!name) return;
    setTasks((all) => [...all, { id: crypto.randomUUID(), title: name, priority, due, done: false }]);
    setTitle("");
    setDue("");
    clearFilters(); // so the new task is never hidden by an old filter
    setMessage(`${name} added.`);
  };

  return (
    <div className={styles.demo}>
      <div className={styles.controls}>
        <label className={styles.search}>
          <span className="visually-hidden">Search tasks</span>
          <input
            type="search"
            placeholder="Search tasks"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <button type="button" className={styles.sort} onClick={() => setSoonestFirst((value) => !value)}>
          {soonestFirst ? "Soonest first" : "Latest first"}
        </button>
        <fieldset className={styles.filters}>
          <legend className="visually-hidden">Filter by priority</legend>
          {FILTERS.map((option) => (
            <label key={option} className={styles.filter}>
              <input
                type="radio"
                name="task-priority-filter"
                checked={filter === option}
                onChange={() => setFilter(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={styles.listArea}>
        <ul className={styles.list}>
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((task) => (
              <m.li
                key={task.id}
                layout="position"
                className={styles.row}
                data-done={task.done || undefined}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.18 } }}
                transition={{ layout: SPRING, opacity: { duration: 0.22 } }}
              >
                <label className={styles.task}>
                  <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
                  <span className={styles.title}>{task.title}</span>
                </label>
                <span className={styles.priority} data-priority={task.priority}>
                  <span className="visually-hidden">Priority: </span>
                  {task.priority}
                </span>
                <span className={styles.due}>
                  <span className="visually-hidden">Due: </span>
                  {formatDue(task.due)}
                </span>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
        {visible.length === 0 && (
          <p className={styles.empty}>
            No tasks match.{" "}
            <button type="button" onClick={clearFilters}>
              Clear the filters.
            </button>
          </p>
        )}
      </div>

      <form className={styles.add} onSubmit={add}>
        <label className={styles.addTitle}>
          <span>New task</span>
          <input value={title} maxLength={60} required onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>
          <span>Priority</span>
          <select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
            {PRIORITIES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Due</span>
          <input type="date" value={due} onChange={(event) => setDue(event.target.value)} />
        </label>
        <Button type="submit">Add task</Button>
      </form>

      <p className={styles.count}>
        {open} open, {tasks.length - open} done
      </p>
      <p className="visually-hidden" role="status">
        {message} {visible.length} of {tasks.length} tasks shown.
      </p>
    </div>
  );
}
