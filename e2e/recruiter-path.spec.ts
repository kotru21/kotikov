import { expect, type Locator, test } from "@playwright/test";

const profileLinks = [
  [/Профиль в LinkedIn/i, "https://www.linkedin.com/in/arseni-batura/"],
  [/Сертификаты в LinkedIn/i, "https://www.linkedin.com/in/arseni-batura/details/certifications/"],
  [/inbox@ktkv\.me/i, "mailto:inbox@ktkv.me"],
  [/evtxview\s+Находит пропуски в журналах Windows/i, "https://github.com/kotru21/evtx-viewer"],
  [
    /CodeAnalyzer\s+Ищет уязвимости в JS\/TS · отчёт SARIF/i,
    "https://github.com/kotru21/CodeAnalyzerPython",
  ],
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
    await expect(intro.locator("#skills")).toHaveText(
      "SOC-аналитик. Расследую инциденты и пишу инструменты для анализа журналов Windows и проверки кода."
    );
    await expect(intro).not.toContainText("hoster.by");
    await expect(intro).not.toContainText(/CTF/i);
    const ctf = page.getByRole("region", { name: "CTF" });
    await expect(ctf).toContainText("BESchildren");
    await expect(ctf.getByRole("listitem")).toHaveText(
      [
        /Кубок CTF России 2026\s*Топ-10 отбора · смешанный зачёт/,
        /KubCTF Autumn 2026\s*2-е в студенческой лиге/,
        /CubeCTF 2026\s*14-е из 73 команд/,
        /Kaspersky CTF 2026\s*21-е из 247 в России и СНГ/,
      ],
      { useInnerText: true }
    );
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

  test("opens projects from the first mobile screen without JavaScript", async ({
    page,
    isMobile,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const jump = page.locator("#contacts").getByRole("link", { name: "Проекты", exact: true });
    await expect(jump).toBeInViewport({ ratio: 1 });
    await expect(jump).toHaveAttribute("href", "#projects");
    if (isMobile) await jump.tap();
    else await jump.click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator("#projects")).toBeInViewport({ ratio: 1 });
  });
});

async function expectUnobstructedFeedback(status: Locator): Promise<void> {
  await expect(status).toBeInViewport({ ratio: 1 });
  const gaps = await status.evaluate((message) => {
    const email = document.querySelector('#contacts a[href^="mailto:"]');
    const button = document.querySelector("#contacts button");
    if (!email || !button) throw new Error("Missing email controls");
    const copy = button.getBoundingClientRect();
    const feedback = message.getBoundingClientRect();
    return {
      beforeButton: copy.left - email.getBoundingClientRect().right,
      afterButton: Math.max(feedback.top - copy.bottom, feedback.left - copy.right),
    };
  });
  expect(gaps.beforeButton).toBeGreaterThanOrEqual(8);
  expect(gaps.afterButton).toBeGreaterThanOrEqual(8);
}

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
  const status = page.getByRole("status");
  await expect(status).toContainText(/скопирован/i);
  await expectUnobstructedFeedback(status);
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("inbox@ktkv.me");
  expect(await project.boundingBox()).toEqual(before);
});

test("keeps the email link usable when clipboard access is denied", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /скопировать/i }).click();
  const status = page.getByRole("status");
  await expect(status).toContainText(/не удалось|вручную/i);
  await expectUnobstructedFeedback(status);
  await expect(page.getByRole("link", { name: /inbox@ktkv\.me/i })).toHaveAttribute(
    "href",
    "mailto:inbox@ktkv.me"
  );
});
