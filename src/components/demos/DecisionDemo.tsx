"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";
import { decisionDemo, fill } from "@/data/demos";
import { signal, strike } from "@/lib/universe";
import styles from "./DecisionDemo.module.scss";

const { copy, questions, results } = decisionDemo;
const EMPTY: readonly (boolean | null)[] = questions.map(() => null);
const ROADS = ["M0 150C110 150 130 50 300 50", "M0 150H300", "M0 150C110 150 130 250 300 250"];

/** Five questions. The number of times yes decides which road lights up. */
export default function DecisionDemo() {
  const [task, setTask] = useState<string>(decisionDemo.task);
  const [answers, setAnswers] = useState(EMPTY);

  const answered = answers.filter((answer) => answer !== null).length;
  const yes = answers.filter(Boolean).length;
  const done = answered === questions.length;
  const chosen = !done ? null : yes >= 4 ? 0 : yes >= 2 ? 1 : 2;

  useEffect(() => {
    signal(Number(chosen === 0), Number(chosen === 1), Number(chosen === 2));
    if (chosen !== null) strike();
  }, [chosen]);

  return (
    <div className={styles.demo}>
      <div className={styles.form}>
        <label className={styles.task}>
          {copy.task}
          <input value={task} maxLength={60} onChange={(event) => setTask(event.target.value)} />
        </label>
        {questions.map((question, i) => (
          <fieldset key={question} className={styles.question}>
            <legend>{question}</legend>
            {[true, false].map((value) => (
              <label key={String(value)}>
                <input
                  type="radio"
                  name={`question-${i}`}
                  checked={answers[i] === value}
                  onChange={() => setAnswers((all) => all.map((answer, at) => (at === i ? value : answer)))}
                />
                <span>{value ? copy.yes : copy.no}</span>
              </label>
            ))}
          </fieldset>
        ))}
        <button type="button" className={styles.again} onClick={() => setAnswers(EMPTY)} disabled={answered === 0}>
          {copy.again}
        </button>
      </div>

      <div className={styles.roads}>
        <svg viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {ROADS.map((road, i) => (
            <g key={road} data-road={results[i].key}>
              <path className={styles.road} d={road} />
              <m.path
                className={styles.lit}
                d={road}
                initial={false}
                animate={{ pathLength: chosen === i ? 1 : 0, opacity: chosen === i ? 1 : 0 }}
                transition={{ duration: chosen === i ? 0.7 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </g>
          ))}
        </svg>
        <ul>
          {results.map((result, i) => (
            <li key={result.key} data-road={result.key} data-chosen={chosen === i || undefined}>
              <span className={styles.label}>{result.label}</span>
              <span>{result.rule}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className={styles.verdict} role="status">
        {chosen !== null ? (
          <>
            {task.trim() && `${task.trim()}: `}
            <strong>{results[chosen].label}</strong>. {fill(copy.result, { yes })}
          </>
        ) : (
          fill(copy.waiting, { count: answered })
        )}
      </p>
    </div>
  );
}
