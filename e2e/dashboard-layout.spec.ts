import { expect, test } from "@playwright/test";

for (const [width, height] of [
  [1280, 720],
  [1366, 768],
  [1440, 900],
] as const) {
  test(`the entire profile fits a ${String(width)} × ${String(height)} viewport`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const metrics = await page.evaluate(() => {
      const root = document.documentElement;
      return {
        verticalOverflow: root.scrollHeight - root.clientHeight,
        horizontalOverflow: root.scrollWidth - root.clientWidth,
        scrollY: window.scrollY,
      };
    });
    expect(metrics).toEqual({ verticalOverflow: 0, horizontalOverflow: 0, scrollY: 0 });
    const visibleContent = [
      page.getByRole("heading", { level: 1 }),
      page.locator("#experience").getByText("SOC-аналитик", { exact: true }),
      page.locator("#skills"),
      page.getByRole("link", { name: /Написать в LinkedIn/i }),
      page.getByRole("link", { name: /inbox@ktkv\.me/i }),
      page.getByRole("button", { name: /скопировать/i }),
      page.getByRole("link", { name: /evtxview/i }),
      page.getByRole("link", { name: /CodeAnalyzer/i }),
      page.locator("#experience"),
      page.getByRole("heading", { name: "Опыт работы", level: 2 }),
      page.locator("#experience").getByRole("listitem").filter({ hasText: "hoster.by" }),
      page.locator("#experience").getByRole("listitem").filter({ hasText: "Innowise" }),
      page.getByRole("link", { name: /Все проекты на GitHub/i }),
      page.getByRole("region", { name: "CTF" }),
      page.getByRole("link", { name: /Сертификаты в LinkedIn/i }),
      page.locator('a[href*="habr.com"]'),
    ];
    await Promise.all(visibleContent.map((item) => expect(item).toBeInViewport({ ratio: 1 })));
  });
}

for (const { width, textScale } of [
  { width: 320, textScale: "100%" },
  { width: 375, textScale: "100%" },
  { width: 375, textScale: "200%" },
]) {
  test(`the profile reflows at ${String(width)}px with ${textScale} text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale;
    }, textScale);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow).toBe(0);
    const readingOrder = [
      page.getByRole("heading", { level: 1 }),
      page.locator("#contacts"),
      page.locator("#experience"),
      page.locator("#projects"),
      page.getByRole("region", { name: "CTF" }),
      page.getByText(/Информационная безопасность, выпуск 2028/),
      page.getByRole("navigation", { name: "Профили" }),
    ];
    const boxes = await Promise.all(readingOrder.map((item) => item.boundingBox()));
    let previousBottom = 0;
    for (const box of boxes) {
      if (box === null) throw new Error("A profile section is missing from the mobile layout");
      expect(box.y).toBeGreaterThanOrEqual(previousBottom - 1);
      previousBottom = box.y + box.height;
    }
    for (const item of [
      page.getByRole("heading", { level: 1 }),
      page.getByRole("link", { name: /CodeAnalyzer/i }),
      page.locator('a[href*="habr.com"]'),
    ]) {
      await item.scrollIntoViewIfNeeded();
      await expect(item).toBeInViewport({ ratio: 1 });
      const textFits = await item.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const { left, right } = range.getBoundingClientRect();
        return left >= -1 && right <= document.documentElement.clientWidth + 1;
      });
      expect(textFits).toBe(true);
    }
  });
}
