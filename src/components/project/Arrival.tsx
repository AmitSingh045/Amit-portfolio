"use client";

import { useEffect } from "react";
import type { ProjectSlug } from "@/data/projects";
import { useTear } from "@/hooks/useTear";
import { enter, leave } from "@/lib/universe";

/** Tells the scene which universe the page belongs to. Escape leaves it. */
export default function Arrival({ slug }: { slug: ProjectSlug }) {
  const { back } = useTear();

  useEffect(() => {
    const { dataset } = document.documentElement;
    // Came through a tear: the keyboard starts at the top of the new page.
    if ("tearing" in dataset) document.getElementById("main")?.focus({ preventScroll: true });
    delete dataset.tearing;
    enter(slug);
    return leave;
  }, [slug]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector("dialog[open], [role=dialog]")) return;
      // In a search field Escape first empties the field.
      const { activeElement: field } = document;
      if (field instanceof HTMLInputElement && field.type === "search" && field.value) return;
      back(slug);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, slug]);

  return null;
}
