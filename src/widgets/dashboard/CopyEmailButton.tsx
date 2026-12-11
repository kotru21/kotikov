"use client";

import { CheckIcon, DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { useState, useSyncExternalStore } from "react";

import styles from "./Dashboard.module.css";

// Only hydration changes this snapshot. There are no subsequent updates to subscribe to.
const subscribe = (): (() => void) => () => undefined;
const clientSnapshot = (): boolean => true;
const serverSnapshot = (): boolean => false;

export function CopyEmailButton({ email }: { email: string }): React.JSX.Element | null {
  const interactive = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [message, setMessage] = useState("");
  if (!interactive) return null;

  async function copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email скопирован");
    } catch {
      setMessage("Скопируйте адрес вручную");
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
        onBlur={() => setMessage("")}
      >
        {message === "Email скопирован" ? (
          <CheckIcon aria-hidden="true" />
        ) : (
          <DocumentDuplicateIcon aria-hidden="true" />
        )}
      </button>
      <output className={styles.copyStatus}>{message}</output>
    </>
  );
}
