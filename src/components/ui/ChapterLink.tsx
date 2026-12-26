"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** A link to a chapter of the front page, from there or from any other page. */
export default function ChapterLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  const home = usePathname() === "/";
  if (home || !href.startsWith("#")) return <a {...props} href={href} />;
  return <Link {...props} href={href === "#top" ? "/" : `/${href}`} />;
}
