import { profile } from "@/data/profile";
import RestToggle from "@/components/ui/RestToggle";
import BabySpider from "@/components/ui/BabySpider";
import FooterName from "./FooterName";
import styles from "./Footer.module.scss";

/** The name across the full width, sized by the SVG so it always fits. */
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <FooterName name={profile.name} />
      <p className="visually-hidden">{profile.name}</p>
      <BabySpider place="footer" className={styles.baby} />
      <RestToggle className={styles.rest} />
    </footer>
  );
}
