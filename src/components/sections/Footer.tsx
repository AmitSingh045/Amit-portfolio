import { profile } from "@/data/profile";
import RestToggle from "@/components/ui/RestToggle";
import styles from "./Footer.module.scss";

/** The name across the full width, sized by the SVG so it always fits. */
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <svg viewBox="0 0 1000 96" aria-hidden="true" focusable="false">
        <text x="0" y="76" textLength="1000" lengthAdjust="spacingAndGlyphs">
          {profile.name}
        </text>
      </svg>
      <p className="visually-hidden">{profile.name}</p>
      <RestToggle className={styles.rest} />
    </footer>
  );
}
