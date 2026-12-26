"use client";

import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { hasWebGL } from "@/lib/quality";
import styles from "./StageHost.module.scss";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** If the scene throws, the page carries on with the drawn webs. */
class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Without the scene there is nothing to wait for: shows the page as it is. */
function forget() {
  const { dataset } = document.documentElement;
  delete dataset.canvas;
  delete dataset.name;
  delete dataset.opening;
}

/**
 * Loads Three.js after the first paint, and only when it will be used. Until
 * then, with reduced motion or without WebGL, the SVG webs stay in place.
 */
export default function StageHost() {
  const reduced = useReducedMotion();
  const [allowed, setAllowed] = useState(false);
  const home = usePathname() === "/";

  useEffect(() => {
    const start = () => {
      const possible = hasWebGL();
      if (!possible) forget();
      setAllowed(possible);
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 200);
    return () => clearTimeout(id);
  }, []);

  const show = allowed && !reduced;

  useEffect(() => {
    if (!show) return;
    return forget;
  }, [show]);

  const onReady = useCallback(() => {
    document.documentElement.dataset.canvas = "ready";
  }, []);
  const onLost = useCallback(() => setAllowed(false), []);

  if (!show) return null;

  return (
    <div className={styles.canvas} aria-hidden="true">
      <Boundary onError={onLost}>
        <Scene home={home} onReady={onReady} onLost={onLost} />
      </Boundary>
    </div>
  );
}
