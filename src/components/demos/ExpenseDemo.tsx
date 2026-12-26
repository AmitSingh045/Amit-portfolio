"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import Button from "@/components/ui/Button";
import { expenseDemo, fill } from "@/data/demos";
import { signal, strike } from "@/lib/universe";
import styles from "./ExpenseDemo.module.scss";

const { copy, budget } = expenseDemo;
const SPRING = { type: "spring", stiffness: 380, damping: 36 } as const;
const LINES = [92, 87, 82, 77];

const money = (value: number) => `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

/** Add expenses and watch the budget ring fill, up to a warning. */
export default function ExpenseDemo() {
  const id = useId();
  const amountField = useRef<HTMLInputElement>(null);
  const [expenses, setExpenses] = useState<readonly { id: string; label: string; amount: number }[]>(
    expenseDemo.expenses
  );
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [threshold, setThreshold] = useState<number>(expenseDemo.threshold);
  const [wrong, setWrong] = useState(false);

  const spent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const share = spent / budget;
  const reached = share * 100 >= threshold;

  // The banknote around the page fills with the ring.
  useEffect(() => signal(Math.min(1, share), reached ? 1 : 0), [share, reached]);
  useEffect(() => {
    if (reached) strike();
  }, [reached]);

  const add = (event: FormEvent) => {
    event.preventDefault();
    const value = Math.round(Number(amount) * 100) / 100;
    if (!(value > 0)) {
      setWrong(true);
      amountField.current?.focus();
      return;
    }
    setExpenses((all) => [{ id: crypto.randomUUID(), label: label.trim(), amount: value }, ...all]);
    setLabel("");
    setAmount("");
  };

  return (
    <div className={styles.demo}>
      <div className={styles.ring}>
        <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
          {LINES.map((r, i) => (
            <g key={r}>
              <circle className={styles.track} cx="100" cy="100" r={r} />
              <m.circle
                className={styles.spent}
                data-reached={reached || undefined}
                cx="100"
                cy="100"
                r={r}
                transform="rotate(-90 100 100)"
                initial={false}
                animate={{ pathLength: Math.min(1, share) }}
                transition={{ ...SPRING, delay: i * 0.05 }}
              />
            </g>
          ))}
          <line
            className={styles.mark}
            x1="100"
            y1="4"
            x2="100"
            y2="28"
            transform={`rotate(${threshold * 3.6} 100 100)`}
          />
        </svg>
        <p className={styles.sum}>
          <strong>{money(spent)}</strong>
          <span>
            {copy.spent} {money(budget)}
          </span>
          <span>
            {money(Math.abs(budget - spent))} {spent > budget ? copy.over : copy.left}
          </span>
        </p>
      </div>

      <div className={styles.side}>
        <form className={styles.add} onSubmit={add} noValidate>
          <label className={styles.what}>
            {copy.label}
            <input value={label} maxLength={40} onChange={(event) => setLabel(event.target.value)} />
          </label>
          <label>
            {copy.amount}
            <input
              ref={amountField}
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={amount}
              aria-invalid={wrong || undefined}
              aria-describedby={wrong ? `${id}-wrong` : undefined}
              onChange={(event) => {
                setAmount(event.target.value);
                setWrong(false);
              }}
            />
          </label>
          <Button type="submit">{copy.add}</Button>
          {wrong && (
            <p id={`${id}-wrong`} className={styles.wrong}>
              {copy.amountError}
            </p>
          )}
        </form>

        <label className={styles.limit}>
          <span>
            {copy.threshold} <strong>{threshold}%</strong>
          </span>
          <input
            type="range"
            min="50"
            max="100"
            step="5"
            value={threshold}
            aria-valuetext={`${threshold}%`}
            onChange={(event) => setThreshold(Number(event.target.value))}
          />
        </label>
        <p className={styles.alert} data-reached={reached || undefined} role="status">
          {fill(reached ? copy.alert : copy.calm, { share: threshold })}
        </p>

        <ul className={styles.list} aria-label={copy.list}>
          <AnimatePresence initial={false} mode="popLayout">
            {expenses.map((expense) => (
              <m.li
                key={expense.id}
                layout="position"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={SPRING}
              >
                <span className={styles.name}>{expense.label || copy.unnamed}</span>
                <span>{money(expense.amount)}</span>
                <button type="button" onClick={() => setExpenses((all) => all.filter((item) => item !== expense))}>
                  {copy.remove}
                  <span className="visually-hidden"> {expense.label}</span>
                </button>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
