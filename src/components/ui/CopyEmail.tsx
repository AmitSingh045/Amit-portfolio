"use client";

import { useEffect, useRef, useState } from "react";
import { copy, profile } from "@/data/profile";
import styles from "./CopyEmail.module.scss";

export default function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      // Clipboard access can be refused. The mail link still gets there.
      window.location.href = `mailto:${profile.email}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <button
        type="button"
        className={styles.email}
        data-copied={copied || undefined}
        aria-label={`${copy.contact.copyHint}: ${profile.email}`}
        onClick={onClick}
      >
        {/* The address keeps its space, so nothing moves when the text changes. */}
        <span className={styles.address}>{profile.email}</span>
        <span className={styles.copied} aria-hidden="true">
          {copy.contact.copied}
        </span>
      </button>
      <span className="visually-hidden" role="status">
        {copied ? copy.contact.copied : ""}
      </span>
    </>
  );
}
