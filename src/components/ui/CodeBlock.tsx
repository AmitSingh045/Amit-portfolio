import { codeToTokens, type ThemeRegistration } from "shiki";
import type { RequestStep } from "@/data/requestSteps";
import { copy } from "@/data/profile";
import styles from "./CodeBlock.module.scss";

// Two tones only. In this site orange and mint mean "going out" and "coming
// back", so they mark the line the request is on, not strings or keywords.
const theme: ThemeRegistration = {
  name: "portfolio",
  type: "dark",
  fg: "#ECE8DF",
  bg: "#141A18",
  settings: [
    { settings: { foreground: "#ECE8DF" } },
    {
      scope: ["keyword", "storage", "punctuation", "meta.brace", "comment", "constant.language", "keyword.operator"],
      settings: { foreground: "#9DA8A1" },
    },
    { scope: ["entity.name", "support.function", "meta.function-call.generic"], settings: { fontStyle: "bold" } },
  ],
};

/** Highlighted on the server at build time, so no highlighter reaches the browser. */
export default async function CodeBlock({ step }: { step: RequestStep }) {
  const { tokens } = await codeToTokens(step.code, { lang: step.lang, theme });
  const tone = step.id === "response" ? styles.response : styles.request;

  return (
    <figure className={styles.figure}>
      <pre className={styles.pre} tabIndex={0} aria-label={`Code: ${step.file}`} role="region">
        <code>
          {tokens.map((line, i) => (
            <span key={i} className={[styles.line, i + 1 === step.activeLine ? tone : ""].join(" ")}>
              {line.map((token, t) => (
                <span key={t} style={{ color: token.color, fontWeight: token.fontStyle === 2 ? 600 : undefined }}>
                  {token.content}
                </span>
              ))}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
      <figcaption className={styles.caption}>
        <span>{step.file}</span>
        <span>{copy.journey.codeCaption}</span>
      </figcaption>
    </figure>
  );
}
