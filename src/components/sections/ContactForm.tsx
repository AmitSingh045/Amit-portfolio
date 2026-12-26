"use client";

import { useState, type FormEvent } from "react";
import { copy, profile } from "@/data/profile";
import Button from "@/components/ui/Button";
import styles from "./Contact.module.scss";

/** There is no server behind this: it fills in a message in the visitor's own email app. */
export default function ContactForm({ onSent }: { onSent: (message: string) => void }) {
  const [opened, setOpened] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim();
    const message = String(data.get("message")).trim();
    const subject = encodeURIComponent(`Message from ${name}`);
    const body = encodeURIComponent(`${message}\r\n\r\n${name}\r\n${email}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setOpened(true);
    onSent(message);
  };

  return (
    <form onSubmit={onSubmit}>
      <label>
        {copy.contact.name}
        <input name="name" autoComplete="name" required maxLength={80} />
      </label>
      <label>
        {copy.contact.email}
        <input name="email" type="email" autoComplete="email" required maxLength={120} />
      </label>
      <label>
        {copy.contact.message}
        <textarea name="message" rows={5} required maxLength={1500} />
      </label>
      <Button type="submit">{copy.contact.send}</Button>
      <p className={styles.sent} role="status">
        {opened ? copy.contact.sent : ""}
      </p>
    </form>
  );
}
