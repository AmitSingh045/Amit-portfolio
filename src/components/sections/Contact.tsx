import { copy, profile } from "@/data/profile";
import Skyline from "@/components/art/Skyline";
import CopyButton from "@/components/ui/CopyButton";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.scss";

export default function Contact() {
  const links = [
    { label: "GitHub", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
    { label: copy.contact.cv, href: profile.cv },
  ];

  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.dawn}>
        <Skyline className={styles.city} />
      </div>
      <div className={styles.inner}>
        <h2 id="contact-title" className={styles.title}>
          {copy.contact.title}
        </h2>
        <div className={styles.form}>
          <ContactForm />
        </div>
        <address className={styles.direct}>
          <p className={styles.status}>{profile.status}</p>
          <a className={styles.email} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <div>
            <CopyButton value={profile.email} />
          </div>
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </address>
      </div>
    </section>
  );
}
