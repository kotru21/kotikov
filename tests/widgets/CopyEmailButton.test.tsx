import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CopyEmailButton } from "@/widgets/dashboard/CopyEmailButton";

const EMAIL = "inbox@ktkv.me";
const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");

afterEach(() => {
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

  it("reports clipboard rejection and lets the user retry", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockRejectedValueOnce(new Error("Clipboard permission denied"));
    setClipboard(writeText);
    render(<CopyEmailButton email={EMAIL} />);

    await user.click(screen.getByRole("button", { name: "Скопировать email" }));
    expect(screen.getByRole("status")).toHaveTextContent("Скопируйте адрес вручную");

    writeText.mockResolvedValueOnce(undefined);
    await user.click(screen.getByRole("button", { name: "Скопировать email" }));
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
