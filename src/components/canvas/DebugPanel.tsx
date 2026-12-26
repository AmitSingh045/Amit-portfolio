"use client";

import { shaderParams } from "@/lib/shaderParams";
import styles from "./DebugPanel.module.scss";

const RANGES = {
  warp: [0, 1.5],
  accent: [0, 1],
  grain: [0, 12],
  speed: [0, 6],
} as const;

/** Development only, at ?debug. Edits the shader uniforms live. */
export default function DebugPanel() {
  return (
    <form className={styles.panel}>
      {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((key) => (
        <label key={key}>
          {key}
          <input
            type="range"
            min={RANGES[key][0]}
            max={RANGES[key][1]}
            step={0.01}
            defaultValue={shaderParams[key]}
            onInput={(event) => {
              shaderParams[key] = Number(event.currentTarget.value);
            }}
          />
        </label>
      ))}
    </form>
  );
}
