"use client";

import "./globals.css";

import { useEffect } from "react";

import { RecoveryScreen } from "./components/RecoveryScreen";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps): React.JSX.Element {
  useEffect(() => {
    console.error("Global Error", { digest: error.digest ?? "unknown" });
  }, [error.digest]);

  return (
    <html lang="ru" style={{ colorScheme: "dark", backgroundColor: "#141818" }}>
      <body style={{ margin: 0 }}>
        <RecoveryScreen title="Критическая ошибка" description="Не удалось открыть профиль.">
          <button type="button" onClick={reset}>
            Перезагрузить
          </button>
          {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- recovery must work outside the router. */}
          <a href="/">На главную</a>
        </RecoveryScreen>
      </body>
    </html>
  );
}
