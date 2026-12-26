"use client";

import { useRef, type ComponentProps } from "react";
import { useMagnetic } from "@/hooks/useMagnetic";
import styles from "./Button.module.scss";

type Props = {
  variant?: "primary" | "quiet";
  magnetic?: boolean;
} & (({ href: string } & ComponentProps<"a">) | ({ href?: undefined } & ComponentProps<"button">));

export default function Button({ variant = "primary", magnetic = false, className, ...props }: Props) {
  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, magnetic);
  const classes = [styles.button, styles[variant], className].filter(Boolean).join(" ");

  if (props.href !== undefined) {
    return <a {...props} ref={ref as React.RefObject<HTMLAnchorElement>} className={classes} />;
  }
  return <button type="button" {...props} ref={ref as React.RefObject<HTMLButtonElement>} className={classes} />;
}
