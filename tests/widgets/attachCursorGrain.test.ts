import { afterEach, expect, it, vi } from "vitest";

import { attachCursorGrain } from "@/widgets/dashboard/attachCursorGrain";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("clears pending grain on keyboard input and waits for actual pointer movement", () => {
  vi.useFakeTimers();
  const media = Object.assign(new EventTarget(), { matches: true });
  vi.stubGlobal("matchMedia", () => media);
  const root = document.createElement("div");
  const button = document.createElement("button");
  button.setAttribute("data-grain", "");
  root.append(button);
  const detach = attachCursorGrain(root);
  const point = { bubbles: true, pointerType: "mouse", clientX: 12, clientY: 20 };
  try {
    button.dispatchEvent(new PointerEvent("pointermove", point));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    // Replacing the copy icon can send pointerover while the mouse is stationary.
    button.dispatchEvent(new PointerEvent("pointerover", point));
    vi.advanceTimersToNextFrame();
    expect(button).not.toHaveAttribute("data-grain-active");

    button.dispatchEvent(new PointerEvent("pointermove", { ...point, clientX: 13 }));
    vi.advanceTimersToNextFrame();
    expect(button).toHaveAttribute("data-grain-active");
    expect(button.style.getPropertyValue("--grain-x")).toBe("13px");

    media.matches = false;
    media.dispatchEvent(new Event("change"));
    button.dispatchEvent(new PointerEvent("pointermove", point));
    vi.advanceTimersToNextFrame();
    expect(button).not.toHaveAttribute("data-grain-active");
    expect(button.style.getPropertyValue("--grain-x")).toBe("");
  } finally {
    detach();
  }
});

it("keeps the grain on the same card over its children and clears it when leaving", () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: true }));
  const root = document.createElement("div");
  const card = document.createElement("article");
  card.setAttribute("data-grain", "");
  const label = document.createElement("span");
  card.append(label);
  root.append(card);
  vi.spyOn(card, "getBoundingClientRect").mockReturnValue(new DOMRect(30, 40, 180, 60));
  const detach = attachCursorGrain(root);
  const mouse = { bubbles: true, pointerType: "mouse", clientX: 40, clientY: 58 };
  try {
    card.dispatchEvent(new PointerEvent("pointermove", mouse));
    label.dispatchEvent(new PointerEvent("pointermove", { ...mouse, clientX: 60 }));
    vi.advanceTimersToNextFrame();
    expect(card.style.getPropertyValue("--grain-x")).toBe("30px");
    expect(card.style.getPropertyValue("--grain-y")).toBe("18px");
    card.dispatchEvent(new PointerEvent("pointerout", { ...mouse, relatedTarget: label }));
    expect(card).toHaveAttribute("data-grain-active");

    label.dispatchEvent(new PointerEvent("pointerout", { ...mouse, relatedTarget: root }));
    expect(card).not.toHaveAttribute("data-grain-active");
    card.dispatchEvent(new PointerEvent("pointermove", { ...mouse, pointerType: "touch" }));
    vi.advanceTimersToNextFrame();
    expect(card).not.toHaveAttribute("data-grain-active");
  } finally {
    detach();
  }
});
