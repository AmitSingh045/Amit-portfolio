import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ProjectSlug } from "@/data/projects";

/** Each demo is its own file, so a project page only loads the one it shows. */
const demos: Record<ProjectSlug, ComponentType> = {
  "expense-tracker": dynamic(() => import("@/components/demos/ExpenseDemo")),
  "decision-app": dynamic(() => import("@/components/demos/DecisionDemo")),
  "task-manager": dynamic(() => import("@/components/demos/TaskDemo")),
  "django-blog": dynamic(() => import("@/components/demos/BlogDemo")),
};

export default function Demo({ slug }: { slug: ProjectSlug }) {
  const Shown = demos[slug];
  return <Shown />;
}
