"use client";

import { useRef, useState, type ReactNode } from "react";
import CatchWeb, { type Note } from "./CatchWeb";
import styles from "./Contact.module.scss";
import ContactForm from "./ContactForm";

/** The form, the ways to write directly, and the web that catches the note. */
export default function ContactDesk({ children }: { children: ReactNode }) {
  const form = useRef<HTMLDivElement>(null);
  const web = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState<Note | null>(null);

  const onSent = (text: string) => {
    if (!form.current || !web.current) return;
    const from = form.current.getBoundingClientRect();
    const to = web.current.getBoundingClientRect();
    setNote((before) => ({
      id: (before?.id ?? 0) + 1,
      text,
      x: from.left + from.width / 2 - to.left - to.width / 2,
      y: from.top + from.height / 2 - to.top - to.height / 2,
    }));
  };

  return (
    <>
      <div ref={form} className={styles.form}>
        <ContactForm onSent={onSent} />
      </div>
      <div className={styles.side}>
        {children}
        <div ref={web} className={styles.catch} aria-hidden="true">
          <CatchWeb note={note} />
        </div>
      </div>
    </>
  );
}
