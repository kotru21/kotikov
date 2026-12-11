import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BackButton from "@/app/components/BackButton";
import GlobalError from "@/app/global-error";

const routerBack = vi.fn();
const routerPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: routerBack,
    push: routerPush,
  }),
}));

describe("BackButton", () => {
  beforeEach(() => {
    routerBack.mockReset();
    routerPush.mockReset();
  });

  it("calls router.back when history has prior entries", () => {
    Object.defineProperty(window.history, "length", { configurable: true, value: 3 });

    render(<BackButton />);
    fireEvent.click(screen.getByRole("button", { name: "Назад" }));

    expect(routerBack).toHaveBeenCalledOnce();
    expect(routerPush).not.toHaveBeenCalled();
  });

  it("navigates home when there is no history to go back to", () => {
    Object.defineProperty(window.history, "length", { configurable: true, value: 1 });

    render(<BackButton />);
    fireEvent.click(screen.getByRole("button", { name: "Назад" }));

    expect(routerPush).toHaveBeenCalledWith("/");
    expect(routerBack).not.toHaveBeenCalled();
  });
});

describe("GlobalError", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("offers reload and home recovery", () => {
    const reset = vi.fn();
    const error = Object.assign(new Error("critical"), { digest: "global-digest" });
    render(<GlobalError error={error} reset={reset} />);
    expect(screen.getByRole("heading", { name: "Критическая ошибка" })).toBeVisible();
    expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");

    fireEvent.click(screen.getByRole("button", { name: "Перезагрузить" }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
