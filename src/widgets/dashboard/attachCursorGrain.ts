/** Track the pointer in each hovered surface's own coordinates. */
export function attachCursorGrain(root: HTMLElement): () => void {
  const media = window.matchMedia(
    "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)"
  );
  let surface: HTMLElement | null = null;
  let frame = 0;
  let clientX = 0;
  let clientY = 0;

  function clear(): void {
    cancelAnimationFrame(frame);
    frame = 0;
    surface?.removeAttribute("data-grain-active");
    surface?.style.removeProperty("--grain-x");
    surface?.style.removeProperty("--grain-y");
    surface = null;
  }

  function paint(): void {
    frame = 0;
    if (!surface) return;
    const rect = surface.getBoundingClientRect();
    const x = clientX - rect.left - surface.clientLeft;
    const y = clientY - rect.top - surface.clientTop;
    surface.style.setProperty("--grain-x", `${String(x)}px`);
    surface.style.setProperty("--grain-y", `${String(y)}px`);
    surface.setAttribute("data-grain-active", "");
  }

  function move(event: PointerEvent): void {
    const next =
      media.matches && event.pointerType !== "touch" && event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-grain]")
        : null;
    if (surface !== next) clear();
    if (!next) return;
    surface = next;
    clientX = event.clientX;
    clientY = event.clientY;
    if (frame === 0) frame = requestAnimationFrame(paint);
  }

  function leave(event: PointerEvent): void {
    if (surface && !(event.relatedTarget instanceof Node && surface.contains(event.relatedTarget)))
      clear();
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  // A replaced icon can fire pointerover even while the user navigates by keyboard.
  root.addEventListener("pointermove", move, { signal });
  root.addEventListener("pointerout", leave, { signal });
  root.addEventListener("pointercancel", clear, { signal });
  window.addEventListener("keydown", clear, { signal });
  window.addEventListener("blur", clear, { signal });
  window.addEventListener("scroll", clear, { signal, capture: true, passive: true });
  media.addEventListener("change", clear, { signal });
  return () => {
    listeners.abort();
    clear();
  };
}
