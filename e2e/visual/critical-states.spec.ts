import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const [width, height] of [
  [1440, 900],
  [1280, 720],
  [375, 812],
] as const) {
  test(`dashboard at ${String(width)} × ${String(height)}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route("**/_vercel/**", (route) => route.abort());
    await page.goto("/");
    await expect(page.getByRole("button", { name: /скопировать/i })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`dashboard-${String(width)}.png`, { fullPage: true });
  });
}

test("graphite 404", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/no-such-route");
  await expect(page.getByRole("heading", { name: "Страница не найдена" })).toBeVisible();
  await expect(page).toHaveScreenshot("not-found-375.png");
});
