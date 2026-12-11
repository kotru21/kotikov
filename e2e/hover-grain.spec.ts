import { expect, test } from "@playwright/test";

test("grain follows the mouse inside a job card and clears on exit", async ({ page, isMobile }) => {
  test.skip(isMobile, "Requires a fine pointer with hover.");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /скопировать/i })).toBeVisible();
  const card = page.locator("#experience").getByRole("listitem").first();
  await card.locator("img").evaluate((image: HTMLImageElement) => image.decode());
  await page.evaluate(() => document.fonts.ready);
  const box = await card.boundingBox();
  if (box === null) throw new Error("Expected a visible work experience card");

  // Compare pixels in the same patch while the pointer visits opposite sides of the card.
  const clip = {
    x: Math.round(box.x + box.width - 65),
    y: Math.round(box.y + box.height / 2),
    width: 32,
    height: 24,
  };
  const capture = () => page.screenshot({ clip });
  const resting = await capture();
  const moveIntoPatch = () => page.mouse.move(clip.x + clip.width / 2, clip.y + clip.height / 2);
  const matchesResting = async () => (await capture()).equals(resting);

  await moveIntoPatch();
  await expect.poll(matchesResting).toBe(false);
  await page.mouse.move(box.x + 15, clip.y);
  await expect.poll(matchesResting).toBe(true);
  await moveIntoPatch();
  await expect.poll(matchesResting).toBe(false);
  await page.mouse.move(1, 1);
  await expect.poll(matchesResting).toBe(true);
});

test("project links and contact controls keep their interactions while showing grain", async ({
  page,
  context,
  isMobile,
}) => {
  test.skip(isMobile, "Requires a fine pointer with hover.");
  await context.grantPermissions(["clipboard-write"]);
  await page.goto("/");
  const active = page.locator("[data-grain-active]");
  const primary = page.getByRole("link", { name: /Написать в LinkedIn/i });
  const copy = page.getByRole("button", { name: /скопировать/i });
  const project = page.getByRole("link", { name: /evtxview/i });
  await expect(copy).toBeVisible();

  await primary.hover();
  await expect(primary).toHaveAttribute("data-grain-active");
  await expect(primary).toHaveAttribute("href", "https://www.linkedin.com/in/arseni-batura/");
  await project.hover();
  await expect(project).toHaveAttribute("data-grain-active");
  await expect(active).toHaveCount(1);
  await expect(project).toHaveAttribute("href", "https://github.com/kotru21/evtx-viewer");
  expect(await project.evaluate((el) => getComputedStyle(el, "::before").pointerEvents)).toBe(
    "none"
  );
  await copy.hover();
  await expect(copy).toHaveAttribute("data-grain-active");
  await copy.click();
  await expect(page.getByRole("status")).toContainText(/скопирован/i);
  await page.keyboard.press("Tab");
  await expect(active).toHaveCount(0);
});

test("reduced motion and touch input keep the hover texture inactive", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const active = page.locator("[data-grain-active]");
  const card = page.locator("#experience").getByRole("listitem").first();
  await expect(page.getByRole("button", { name: /скопировать/i })).toBeVisible();

  if (isMobile) {
    await card.tap();
    await expect(active).toHaveCount(0);
    return;
  }

  await card.hover();
  await expect(card).toHaveAttribute("data-grain-active");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(active).toHaveCount(0);
  await page.getByRole("link", { name: /CodeAnalyzer/i }).hover();
  await expect(active).toHaveCount(0);
});
