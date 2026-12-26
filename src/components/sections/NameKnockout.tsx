import { useId } from "react";
import { profile } from "@/data/profile";
import styles from "./Contact.module.scss";

const SIZE = 100;
const LINE = 84;

/** An ink sheet with the letters cut out. The live gradient shows through. */
function Sheet({ lines, width, className }: { lines: readonly string[]; width: number; className: string }) {
  const id = useId();
  const height = LINE * (lines.length - 1) + 96;

  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} focusable="false">
      <mask id={id} maskUnits="userSpaceOnUse" x="-5" y="-5" width={width + 10} height={height + 10}>
        <rect x="-5" y="-5" width={width + 10} height={height + 10} fill="#fff" />
        {lines.map((line, i) => (
          <text
            key={line}
            x="0"
            y={71 + i * LINE}
            fontSize={SIZE}
            textLength={lines.length === 1 ? width : undefined}
            lengthAdjust="spacingAndGlyphs"
            fill="#000"
          >
            {line}
          </text>
        ))}
      </mask>
      <rect x="-2" y="-2" width={width + 4} height={height + 4} fill="var(--ink)" mask={`url(#${id})`} />
    </svg>
  );
}

export default function NameKnockout() {
  return (
    <div className={styles.name} data-gradient-anchor>
      <Sheet lines={[profile.name]} width={960} className={styles.wide} />
      <Sheet lines={profile.name.split(" ")} width={372} className={styles.tall} />
    </div>
  );
}
