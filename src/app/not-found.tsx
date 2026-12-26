import type { Metadata } from "next";
import WebArt from "@/components/art/WebArt";
import Button from "@/components/ui/Button";
import { copy } from "@/data/profile";
import styles from "./not-found.module.scss";

export const metadata: Metadata = { title: copy.lost.title };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className={styles.lost}>
      <WebArt className={styles.web} seed={4} spokes={15} rings={9} wear={1} />
      <h1>{copy.lost.title}</h1>
      <p>{copy.lost.text}</p>
      <Button href="/">{copy.lost.back}</Button>
    </main>
  );
}
