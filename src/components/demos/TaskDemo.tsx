"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { fill, taskDemo, type Priority } from "@/data/demos";
import { signal, strike } from "@/lib/universe";
import styles from "./TaskDemo.module.scss";

const { copy, priorities } = taskDemo;
const SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

/** Tasks as comic panels that move to their new place when something changes. */
export default function TaskDemo() {
  const [tasks, setTasks] = useState(taskDemo.tasks);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Priority | null>(null);

  const needle = query.trim().toLowerCase();
  const visible = tasks
    .filter((task) => (!filter || task.priority === filter) && task.title.toLowerCase().includes(needle))
    .sort(
      (a, b) =>
        Number(a.done) - Number(b.done) || priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
    );
  const done = tasks.filter((task) => task.done).length;

  useEffect(() => signal(done / tasks.length), [done, tasks.length]);

  const toggle = (id: string) => {
    setTasks((all) => all.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
    strike();
  };

  return (
    <div className={styles.demo}>
      <div className={styles.controls}>
        <label className={styles.search}>
          <span className="visually-hidden">{copy.search}</span>
          <input
            type="search"
            placeholder={copy.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <fieldset className={styles.filters}>
          <legend className="visually-hidden">{copy.filter}</legend>
          {[null, ...priorities].map((option) => (
            <label key={option ?? "all"}>
              <input type="radio" name="task-filter" checked={filter === option} onChange={() => setFilter(option)} />
              <span>{option ?? copy.all}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <ul className={styles.panels}>
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((task) => (
            <m.li
              key={task.id}
              layout
              className={styles.panel}
              data-done={task.done || undefined}
              data-priority={task.priority}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              transition={SPRING}
            >
              <label>
                <input type="checkbox" checked={task.done} onChange={() => toggle(task.id)} />
                <span className={styles.title}>{task.title}</span>
                <span className={styles.priority}>
                  <span className="visually-hidden">{copy.priority}: </span>
                  {task.priority}
                </span>
              </label>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>

      {visible.length === 0 && (
        <p>
          {copy.empty}{" "}
          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              setQuery("");
              setFilter(null);
            }}
          >
            {copy.clear}
          </button>
        </p>
      )}
      <p className={styles.count} role="status">
        {fill(copy.count, { open: tasks.length - done, done })}
      </p>
    </div>
  );
}
