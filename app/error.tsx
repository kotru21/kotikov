"use client";

import Link from "next/link";
import { useEffect } from "react";

import { RecoveryScreen } from "./components/RecoveryScreen";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps): React.JSX.Element {
  useEffect(() => {
    console.error("App Router error", { digest: error.digest ?? "unknown" });
  }, [error.digest]);

  return (
    <RecoveryScreen title="Произошла ошибка" description="Не удалось загрузить страницу.">
      <button type="button" onClick={reset}>
        Попробовать снова
      </button>
      <Link href="/">На главную</Link>
      {process.env.NODE_ENV === "development" && (
        <details>
          <summary>Подробности ошибки (dev)</summary>
          <pre>{error.stack ?? error.message}</pre>
        </details>
      )}
    </RecoveryScreen>
  );
}
