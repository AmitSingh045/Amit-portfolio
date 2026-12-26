import { useSyncExternalStore } from "react";
import { stage } from "./stage";

const KEY = "spider-rests";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "yes";
  } catch {
    return stage.resting;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  stage.resting = read();
  return () => listeners.delete(onChange);
}

/** Whether the visitor has told the spider to rest. Remembered between visits. */
export function useResting(): [boolean, (resting: boolean) => void] {
  const resting = useSyncExternalStore(subscribe, () => stage.resting, () => false);
  return [
    resting,
    (value) => {
      stage.resting = value;
      try {
        localStorage.setItem(KEY, value ? "yes" : "no");
      } catch {
        // Private windows may refuse. The choice then lasts for this visit.
      }
      listeners.forEach((listener) => listener());
    },
  ];
}
