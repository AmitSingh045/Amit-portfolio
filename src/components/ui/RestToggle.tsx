"use client";

import { copy } from "@/data/profile";
import { useResting } from "@/lib/rest";

/** Stops the spider from following the visitor. The choice is remembered. */
export default function RestToggle({ className }: { className?: string }) {
  const [resting, setResting] = useResting();
  return (
    <button type="button" className={className} onClick={() => setResting(!resting)}>
      {resting ? copy.spider.wake : copy.spider.rest}
    </button>
  );
}
