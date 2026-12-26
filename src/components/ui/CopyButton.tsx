"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/data/profile";
import Button from "./Button";

export default function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard access can be refused. The mail link still gets there.
      window.location.href = `mailto:${value}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Button variant="quiet" onClick={onClick} aria-label={`${copy.contact.copy} ${value}`} style={{ minWidth: "7rem" }}>
        {copied ? copy.contact.copied : copy.contact.copy}
      </Button>
      <span className="visually-hidden" role="status">
        {copied ? copy.contact.copied : ""}
      </span>
    </>
  );
}
