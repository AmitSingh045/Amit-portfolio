import type { ComponentProps } from "react";
import styles from "./Button.module.scss";

type Props = {
  variant?: "primary" | "quiet";
} & (({ href: string } & ComponentProps<"a">) | ({ href?: undefined } & ComponentProps<"button">));

export default function Button({ variant = "primary", className, ...props }: Props) {
  const classes = [styles.button, styles[variant], className].filter(Boolean).join(" ");
  if (props.href !== undefined) return <a {...props} className={classes} />;
  return <button type="button" {...props} className={classes} />;
}
