import type { ReactNode } from "react";

interface Props {
  as?: "h2" | "h3";
  id?: string;
  className?: string;
  children: ReactNode;
}

/** A heading with the site's one reveal: a masked rise, run by Motion.tsx. */
export default function Heading({ as: Tag = "h2", id, className, children }: Props) {
  return (
    <Tag id={id} className={className}>
      <span className="reveal-mask">
        <span className="reveal-inner" data-reveal>
          {children}
        </span>
      </span>
    </Tag>
  );
}
