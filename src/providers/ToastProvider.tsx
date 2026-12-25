"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Check } from "lucide-react";
import styles from "./ToastProvider.module.scss";

interface ToastContextValue {
  showToast: (message: string) => void;
  copyText: (text: string, label?: string) => Promise<void>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const copyText = useCallback(
    async (text: string, label?: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(label ? `${label} copied: ${text}` : `Copied: ${text}`);
      } catch {
        showToast(`Ready to copy: ${text}`);
      }
    },
    [showToast]
  );

  const value = useMemo(
    () => ({ showToast, copyText }),
    [showToast, copyText]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={[
          styles.toast,
          toastMessage ? styles.toastVisible : "",
        ].join(" ")}
      >
        <span className={styles.toastIcon}>
          <Check size={14} />
        </span>
        <span className={styles.toastText}>{toastMessage}</span>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
