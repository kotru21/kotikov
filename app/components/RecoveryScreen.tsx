import type { ReactNode } from "react";

import { KMark } from "@/shared/ui/KMark";

import styles from "./RecoveryScreen.module.css";

interface RecoveryScreenProps {
  code?: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function RecoveryScreen({
  code,
  title,
  description,
  children,
}: RecoveryScreenProps): React.JSX.Element {
  return (
    <main id="main-content" tabIndex={-1} className={styles.screen}>
      <div className={styles.content}>
        <div className={styles.mark}>
          <KMark className={styles.logo} />
          {code}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className={styles.actions}>{children}</div>
      </div>
    </main>
  );
}
