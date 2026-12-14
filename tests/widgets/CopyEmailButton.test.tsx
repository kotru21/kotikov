import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CopyEmailButton } from "@/widgets/dashboard/CopyEmailButton";

const EMAIL = "inbox@ktkv.me";
const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");

afterEach(() => {
  vi.useRealTimers();
  if (clipboardDescriptor) {
    Object.defineProperty(navigator, "clipboard", clipboardDescriptor);
  } else {
    Reflect.deleteProperty(navigator, "clipboard");
  }
});

function setClipboard(writeText?: (text: string) => Promise<void>): void {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

describe("CopyEmailButton", () => {
  it("copies the address from the keyboard and announces completion", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard(writeText);
    render(<CopyEmailButton email={EMAIL} />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Скопировать email" })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(writeText).toHaveBeenCalledExactlyOnceWith(EMAIL);
    expect(screen.getByRole("status")).toHaveTextContent("Email скопирован");
    await user.tab();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("clears success three seconds after the most recent copy", async () => {
    vi.useFakeTimers();
    setClipboard(() => Promise.resolve());
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole("button");

    await act(async () => button.click());
    act(() => void vi.advanceTimersByTime(2000));
    await act(async () => button.click());
    act(() => void vi.advanceTimersByTime(2999));
    expect(screen.getByRole("status")).toHaveTextContent("Email скопирован");
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("ignores a clipboard result that arrives after blur", async () => {
    const user = userEvent.setup();
    const pending = Promise.withResolvers<void>();
    setClipboard(() => pending.promise);
    render(<CopyEmailButton email={EMAIL} />);

    await user.click(screen.getByRole("button"));
    await user.tab();
    await act(async () => pending.resolve());
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("ignores a late rejection from an earlier copy attempt", async () => {
    const first = Promise.withResolvers<void>();
    setClipboard(vi.fn().mockReturnValueOnce(first.promise).mockResolvedValueOnce(undefined));
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole("button");

    await act(async () => button.click());
    await act(async () => button.click());
    await act(async () => first.reject(new Error("Clipboard permission denied")));
    expect(screen.getByRole("status")).toHaveTextContent("Email скопирован");
  });

  it("keeps the manual copy instructions visible and lets the user retry", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockRejectedValueOnce(new Error("Clipboard permission denied"));
    setClipboard(writeText);
    render(<CopyEmailButton email={EMAIL} />);

    const button = screen.getByRole("button");
    await act(async () => button.click());
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByRole("status")).toHaveTextContent("Скопируйте адрес вручную");

    writeText.mockResolvedValueOnce(undefined);
    await act(async () => button.click());
    expect(screen.getByRole("status")).toHaveTextContent("Email скопирован");
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it("explains how to copy manually when the Clipboard API is unavailable", async () => {
    const user = userEvent.setup();
    setClipboard();
    render(<CopyEmailButton email={EMAIL} />);

    await user.click(screen.getByRole("button", { name: "Скопировать email" }));

    expect(screen.getByRole("status")).toHaveTextContent("Скопируйте адрес вручную");
  });
});
