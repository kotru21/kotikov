"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { attachCursorGrain } from "./attachCursorGrain";
import styles from "./Dashboard.module.css";

export function DashboardFrame({ children }: { children: ReactNode }): React.JSX.Element {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current && typeof window.matchMedia === "function") {
      return attachCursorGrain(root.current);
    }
    return undefined;
  }, []);
  return (
    <div className={styles.frame} ref={root}>
      {children}
    </div>
  );
}
