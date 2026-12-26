import { contactLinks, copy, profile } from "@/data/profile";
import Button from "@/components/ui/Button";
import CopyEmail from "@/components/ui/CopyEmail";
import Heading from "@/components/ui/Heading";
import StackFallback from "@/components/canvas/StackFallback";
import NameKnockout from "./NameKnockout";
import styles from "./Contact.module.scss";

export default function Contact() {
  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <Heading id="contact-title" className={styles.title}>
          {copy.contact.title}
        </Heading>
        <div className={styles.email}>
          <CopyEmail />
        </div>
        <div className={styles.actions}>
          <Button href={`mailto:${profile.email}`} magnetic>
            {copy.contact.mailto}
          </Button>
          <ul className={styles.links}>
            {contactLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={styles.closing} aria-hidden="true">
        <div className={styles.stack} data-stack-anchor="footer">
          <StackFallback light="response" active={2} standIn />
        </div>
        <NameKnockout />
      </div>
    </section>
  );
}
