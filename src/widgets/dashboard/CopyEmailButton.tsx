"use client";

import { CheckIcon, DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import styles from "./Dashboard.module.css";

// Only hydration changes this snapshot. There are no subsequent updates to subscribe to.
const subscribe = (): (() => void) => () => undefined;
const clientSnapshot = (): boolean => true;
const serverSnapshot = (): boolean => false;
const copiedMessage = "Email скопирован";

export function CopyEmailButton({ email }: { email: string }): React.JSX.Element | null {
  const interactive = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [message, setMessage] = useState("");
  const attempt = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const cancelFeedback = useCallback(() => {
    attempt.current += 1;
    window.clearTimeout(timer.current);
  }, []);

  useEffect(() => cancelFeedback, [cancelFeedback]);
  if (!interactive) return null;

  function resetFeedback(): void {
    cancelFeedback();
    setMessage("");
  }

  async function copyEmail(): Promise<void> {
    resetFeedback();
    const current = attempt.current;
    try {
      await navigator.clipboard.writeText(email);
      if (current !== attempt.current) return;
      setMessage(copiedMessage);
      timer.current = window.setTimeout(() => setMessage(""), 3000);
    } catch {
      if (current === attempt.current) setMessage("Скопируйте адрес вручную");
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.copy}
        data-grain=""
        aria-label="Скопировать email"
        title="Скопировать email"
        onClick={() => void copyEmail()}
        onBlur={resetFeedback}
      >
        {message === copiedMessage ? (
          <CheckIcon aria-hidden="true" />
        ) : (
          <DocumentDuplicateIcon aria-hidden="true" />
        )}
      </button>
      <output className={styles.copyStatus}>{message}</output>
    </>
  );
}
