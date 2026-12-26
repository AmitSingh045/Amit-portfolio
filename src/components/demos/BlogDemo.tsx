"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { m, useReducedMotion } from "framer-motion";
import Button from "@/components/ui/Button";
import { blogDemo, fill } from "@/data/demos";
import { signal, strike } from "@/lib/universe";
import { random } from "@/lib/web";
import styles from "./BlogDemo.module.scss";

const { copy } = blogDemo;

/** Words that come in as loose ink and dry in their place. */
function Ink({ text, seed, delay = 0 }: { text: string; seed: number; delay?: number }) {
  const still = useReducedMotion();
  const next = random(seed);
  return text.split(/(\s+)/).map((word, i) => {
    if (!word.trim()) return word;
    const [x, y, turn] = [(next() - 0.5) * 220, (next() - 0.3) * 130, (next() - 0.5) * 70];
    return (
      <m.span
        key={i}
        className={styles.word}
        initial={still ? { opacity: 0 } : { opacity: 0, x: x - 90, y, rotate: turn, scaleX: 1.7, filter: "blur(9px)" }}
        animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scaleX: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.1, delay: delay + i * 0.035, ease: [0.22, 1, 0.36, 1] }}
      >
        {word}
      </m.span>
    );
  });
}

/** Write a title and a line, and the ink sets them into a page. */
export default function BlogDemo() {
  const id = useId();
  const titleField = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState<string>(blogDemo.title);
  const [line, setLine] = useState<string>(blogDemo.line);
  const [post, setPost] = useState<{ title: string; line: string; number: number } | null>(null);
  const [wrong, setWrong] = useState(false);

  useEffect(() => signal(post ? 1 : 0), [post]);

  const publish = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setWrong(true);
      titleField.current?.focus();
      return;
    }
    setPost((last) => ({ title: title.trim(), line: line.trim(), number: (last?.number ?? 0) + 1 }));
    strike();
  };

  return (
    <div className={styles.demo}>
      <form className={styles.form} onSubmit={publish} noValidate>
        <label>
          {copy.title}
          <input
            ref={titleField}
            value={title}
            maxLength={70}
            aria-invalid={wrong || undefined}
            aria-describedby={wrong ? `${id}-wrong` : undefined}
            onChange={(event) => {
              setTitle(event.target.value);
              setWrong(false);
            }}
          />
        </label>
        {wrong && (
          <p id={`${id}-wrong`} className={styles.wrong}>
            {copy.error}
          </p>
        )}
        <label>
          {copy.line}
          <textarea rows={3} maxLength={180} value={line} onChange={(event) => setLine(event.target.value)} />
        </label>
        <div className={styles.actions}>
          <Button type="submit">{copy.publish}</Button>
          {post && (
            <button
              type="button"
              className={styles.again}
              onClick={() => {
                setPost(null);
                setTitle("");
                setLine("");
                titleField.current?.focus();
              }}
            >
              {copy.again}
            </button>
          )}
        </div>
      </form>

      <div className={styles.page} data-empty={!post || undefined}>
        {post ? (
          <article key={post.number} aria-label={post.title}>
            <h3 className={styles.title}>
              <Ink text={post.title} seed={post.number * 7} />
            </h3>
            <p className={styles.line}>
              <Ink text={post.line} seed={post.number * 13} delay={0.25} />
            </p>
          </article>
        ) : (
          <p>{copy.empty}</p>
        )}
      </div>
      <p className="visually-hidden" role="status">
        {post && fill(copy.published, { title: post.title })}
      </p>
    </div>
  );
}
