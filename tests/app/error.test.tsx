import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ErrorPage from "@/app/error";

describe("ErrorPage", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("offers retry and a way home without exposing internal details", () => {
    const reset = vi.fn();
    const error = Object.assign(new Error("private failure details"), { digest: "test-digest" });
    render(<ErrorPage error={error} reset={reset} />);
    expect(screen.getByRole("heading", { name: "Произошла ошибка" })).toBeVisible();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute("href", "/");
    expect(screen.queryByText(/private failure details/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Попробовать снова" }));
    expect(reset).toHaveBeenCalledOnce();
    expect(console.error).toHaveBeenCalledWith("App Router error", { digest: "test-digest" });
  });

  it("makes error details available during development", () => {
    vi.stubEnv("NODE_ENV", "development");
    render(<ErrorPage error={new Error("test failure")} reset={vi.fn()} />);
    expect(screen.getByText("Подробности ошибки (dev)")).toBeInTheDocument();
    expect(screen.getByText(/test failure/)).toBeInTheDocument();
  });
});
