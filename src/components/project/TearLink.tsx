"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { ProjectSlug } from "@/data/projects";
import { plainClick, useTear } from "@/hooks/useTear";

interface Props {
  slug: ProjectSlug;
  /** Leaves this project's universe instead of entering it. */
  back?: boolean;
  className?: string;
  children: ReactNode;
}

/** A link into a project's universe, or from there back to its billboard. */
export default function TearLink({ slug, back = false, className, children }: Props) {
  const tear = useTear();
  return (
    <Link
      href={back ? `/#${slug}` : `/projects/${slug}`}
      className={className}
      onClick={(event) => {
        if (!plainClick(event)) return;
        event.preventDefault();
        if (back) tear.back(slug);
        else tear.into(slug);
      }}
    >
      {children}
    </Link>
  );
}
