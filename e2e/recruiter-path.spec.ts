import { expect, test } from "@playwright/test";

const profileLinks = [
  [/Написать в LinkedIn/i, "https://www.linkedin.com/in/arseni-batura/"],
  [/Сертификаты в LinkedIn/i, "https://www.linkedin.com/in/arseni-batura/details/certifications/"],
  [/inbox@ktkv\.me/i, "mailto:inbox@ktkv.me"],
  [/evtxview/i, "https://github.com/kotru21/evtx-viewer"],
  [/CodeAnalyzer/i, "https://github.com/kotru21/CodeAnalyzerPython"],
  [/Все проекты на GitHub/i, "https://github.com/kotru21?tab=repositories"],
  [/Habr/i, "https://habr.com/ru/users/kotru21/articles/"],
] as const;

test.describe("server-rendered profile", () => {
  test.use({ javaScriptEnabled: false });

  test("direct fragments open the experience and contacts without client navigation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/#experience");
    const experience = page.getByRole("region", { name: "Опыт работы" });
    await expect(experience.getByRole("heading", { name: "hoster.by" })).toBeInViewport();
    await expect(experience.getByText("SOC-аналитик", { exact: true })).toBeInViewport();
    await page.goto("/#contacts");
    const primary = page.locator("#contacts").getByRole("link", { name: /LinkedIn/i });
    await expect(primary).toBeInViewport();
    await expect(primary).toHaveAttribute("href", "https://www.linkedin.com/in/arseni-batura/");
  });

  test("exposes the role, both projects and every contact without JavaScript", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Арсений\s*Котиков/);
    const intro = page.locator("#about");
    await expect(intro).not.toContainText("SOC-аналитик в hoster.by");
    await expect(intro).not.toContainText(/CTF/i);
    const ctf = page.getByRole("region", { name: "CTF" });
    await expect(ctf).toContainText("KubCTF Autumn 2026");
    await expect(ctf).toContainText("Kaspersky CTF 2026");
    await expect(ctf).toContainText("CubeCTF 2026");
    const experience = page.getByRole("region", { name: "Опыт работы" });
    await expect(experience).toHaveAttribute("id", "experience");
    await expect(experience.getByRole("listitem")).toHaveText([
      /hoster\.by.*SOC-аналитик.*(?:алерты|журналы)/i,
      /Innowise.*Frontend-стажёр.*React.*TypeScript/i,
    ]);
    await expect(experience).toContainText("2026 — сейчас");
    await expect(experience).toContainText("июнь — ноябрь 2025");
    await expect(page.getByRole("region", { name: "Проекты" }).getByRole("link")).toHaveCount(3);
    await Promise.all(
      profileLinks.map(([name, href]) => {
        const link = page.getByRole("link", { name }).and(page.locator(`a[href="${href}"]`));
        return expect(link).toBeVisible();
      })
    );
    await expect(page.getByRole("button", { name: /скопировать/i })).toHaveCount(0);
  });
});

test("copies the visible address and announces the result without moving the projects", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const copy = page.getByRole("button", { name: /скопировать/i });
  await expect(copy).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);
  await copy.scrollIntoViewIfNeeded();
  const project = page.getByRole("link", { name: /evtxview/i });
  const before = await project.boundingBox();
  await copy.click();
  await expect(page.getByRole("status")).toContainText(/скопирован/i);
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("inbox@ktkv.me");
  expect(await project.boundingBox()).toEqual(before);
});

test("keeps the email link usable when clipboard access is denied", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /скопировать/i }).click();
  await expect(page.getByRole("status")).toContainText(/не удалось|вручную/i);
  await expect(page.getByRole("link", { name: /inbox@ktkv\.me/i })).toHaveAttribute(
    "href",
    "mailto:inbox@ktkv.me"
  );
});
