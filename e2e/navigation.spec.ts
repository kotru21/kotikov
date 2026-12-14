import { expect, test } from "@playwright/test";

const profileFragments = [
  "header",
  "about",
  "skills",
  "experience",
  "projects",
  "ctf",
  "contacts",
] as const;

test("opens direct links to each dashboard section on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const id of profileFragments) {
    await page.goto(`/#${id}`);
    const target = page.locator(`#${id}`);
    await expect(target).toHaveCount(1);
    await expect(target).toBeInViewport();
  }
});

test("keyboard users can skip to the content and reach the contact and project links", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.locator('a[href="#main-content"]');
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const expectedOrder = [
    page.getByRole("link", { name: /Профиль в LinkedIn/i }),
    ...(isMobile ? [page.getByRole("link", { name: "Проекты", exact: true })] : []),
    page.getByRole("link", { name: /inbox@ktkv\.me/i }),
    page.getByRole("button", { name: /скопировать/i }),
    page.getByRole("link", { name: /Все проекты на GitHub/i }),
    page.getByRole("link", { name: /evtxview/i }),
    page.getByRole("link", { name: /CodeAnalyzer/i }),
    page.getByRole("link", { name: /Сертификаты в LinkedIn/i }),
    page.locator('a[href*="habr.com"]'),
  ];
  for (const item of expectedOrder) {
    await page.keyboard.press("Tab");
    await expect(item).toBeFocused();
    await expect(item).toBeInViewport();
    await expect(item).not.toHaveCSS("outline-style", "none");
  }
});

test("the graphite profile keeps its colors when the browser prefers a light theme", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.getByRole("button", { name: /тему/ })).toHaveCount(0);
});
