"use client";

import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./CanvasHost.module.scss";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const DebugPanel = process.env.NODE_ENV === "development" ? dynamic(() => import("./DebugPanel"), { ssr: false }) : null;

/** If the scene throws, the page carries on with the SVG stack. */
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

function hasWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

/**
 * Loads Three.js after the first paint, and only when it will be used. Until
 * then, with reduced motion, or without WebGL, the SVG stack stays in place.
 */
export default function CanvasHost() {
  const reduced = useReducedMotion();
  const [allowed, setAllowed] = useState(false);
  const [debug, setDebug] = useState(false);

  useEffect(() => {
    const start = () => setAllowed(hasWebGL());
    setDebug(new URLSearchParams(window.location.search).has("debug"));
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 300);
    return () => clearTimeout(id);
  }, []);

  const show = allowed && !reduced;

  useEffect(() => {
    if (!show) return;
    return () => {
      delete document.documentElement.dataset.canvas;
    };
  }, [show]);

  const onReady = useCallback(() => {
    document.documentElement.dataset.canvas = "ready";
  }, []);
  const onLost = useCallback(() => setAllowed(false), []);

  if (!show) return null;

  return (
    <>
      <div className={styles.canvas} aria-hidden="true">
        <Boundary onError={onLost}>
          <Scene
            maxPixelRatio={window.matchMedia("(min-width: 1024px)").matches ? 1.5 : 1.25}
            onReady={onReady}
            onLost={onLost}
          />
        </Boundary>
      </div>
      {debug && DebugPanel && <DebugPanel />}
    </>
  );
}
