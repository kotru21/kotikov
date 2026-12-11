"use client";

import { useRouter } from "next/navigation";

export default function BackButton(): React.JSX.Element {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push("/");
        }
      }}
    >
      Назад
    </button>
  );
}
